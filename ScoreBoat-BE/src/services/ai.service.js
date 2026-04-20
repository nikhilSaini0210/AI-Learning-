import aiRedisService from "./aiRedis.service.js";
import { createQuizPrompt } from "../utils/prompt/questionPrompt.js";
import { validateQuestions } from "../utils/validate/validateQuestions.js";
import aiRunnerService from "./aiRunner.service.js";
import {
  buildDifficultyMix,
  buildSubjectDistribution,
  getMostFrequent,
} from "../utils/difficulty.js";
import { createFlashcardPrompt } from "../utils/prompt/flashcardPrompt.js";
import AppError from "../utils/AppError.js";
import { validateFlashcards } from "../utils/validate/validateFlashcards .js";
import topicIndexService from "./topicIndex.service.js";
import { ERRORS } from "../utils/errorUtils.js";
import logger from "../utils/logger.js";

const MAX_ITEMS_PER_REQUEST = 5;
const MAX_ATTEMPTS = 3;

const logDistribution = (items) => {
  const subjectCount = {};
  const difficultyCount = {};

  items.forEach((item) => {
    subjectCount[item.subject] = (subjectCount[item.subject] || 0) + 1;
    difficultyCount[item.difficulty] =
      (difficultyCount[item.difficulty] || 0) + 1;
  });
};

const generateQuestionBatch = async ({
  exam,
  subject,
  topic,
  difficulty,
  count,
  scope,
  existingQuestions,
  userId,
  userEmail,
}) => {
  // Fetch pre-computed topic index once — Redis cache-aside, ~1ms on hit
  const topicSummary = await topicIndexService
    .getTopicIndex({ examId: exam, subjectId: subject, topic })
    .catch(() => null);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const prompt = createQuizPrompt({
        exam,
        subject,
        topic,
        difficulty,
        sessionKeywords: existingQuestions,
        count,
        topicSummary,
      });
      const text = await aiRunnerService.runAiWithFallback(prompt, {
        userId,
        userEmail,
        requestType: "question",
      });
      const match = text.match(/\{[\s\S]*\}/);

      if (!match) {
        logger.warn(`Attempt ${attempt}: No JSON found in response`);
        continue;
      }

      const json = JSON.parse(match[0]);
      if (!validateQuestions(json)) {
        logger.warn(`Attempt ${attempt}: Validation failed`);
        continue;
      }

      const questionTexts = json.questions.map((q) => q.question);
      const duplicateFlags = await aiRedisService.checkDuplicateQuestions(
        scope,
        questionTexts,
      );

      const validQuestions = json.questions
        .map((q, idx) =>
          duplicateFlags[idx] ? null : { ...q, subject, difficulty },
        )
        .filter(Boolean);

      if (validQuestions.length > 0) {
        await aiRedisService.saveQuestionHashes(
          scope,
          validQuestions.map((q) => q.question),
        );
      }

      return validQuestions;
    } catch (error) {
      logger.warn(`Attempt ${attempt} failed:`, error.message);
      if (attempt === MAX_ATTEMPTS) return [];
      continue;
    }
  }
  return [];
};

const generateQuestions = async ({
  userId,
  userEmail,
  exam,
  subjects,
  topic,
  batchSize = 5,
  isNewContext = false,
}) => {
  if (!userId) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  if (isNewContext) {
    await aiRedisService.resetUserQuizCache(userId);
  }

  const scope = { userId, exam, topic };
  const normalisedSubjects = subjects.split(",").map((s) => s.trim());

  const difficultyPlan = buildDifficultyMix(batchSize);
  const subjectPlan = buildSubjectDistribution(normalisedSubjects, batchSize);

  const questions = [];

  const numBatches = Math.ceil(batchSize / MAX_ITEMS_PER_REQUEST);

  for (let i = 0; i < numBatches; i++) {
    const startIdx = i * MAX_ITEMS_PER_REQUEST;
    const endIdx = Math.min(startIdx + MAX_ITEMS_PER_REQUEST, batchSize);
    const batchCount = endIdx - startIdx;

    const batchSubjects = subjectPlan.slice(startIdx, endIdx);
    const batchDifficulties = difficultyPlan.slice(startIdx, endIdx);

    const subject = getMostFrequent(batchSubjects);
    const difficulty = getMostFrequent(batchDifficulties);

    const batchResult = await generateQuestionBatch({
      exam,
      subject,
      topic,
      difficulty,
      count: batchCount,
      scope,
      existingQuestions: questions.flatMap((q) => q.keywords || []),
      userId,
      userEmail,
    });

    batchResult.forEach((question, idx) => {
      if (startIdx + idx < batchSize) {
        question.subject = batchSubjects[idx] || subject;
        question.difficulty = batchDifficulties[idx] || difficulty;
      }
    });

    questions.push(...batchResult);
  }

  logger.info(`✅ Generated ${questions.length}/${batchSize} questions`);
  logDistribution(questions);
  return questions.slice(0, batchSize);
};

const generateFlashcardBatch = async ({
  exam,
  subject,
  topic,
  difficulty,
  count,
  scope,
  existingConcepts,
  userId,
  userEmail,
}) => {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const prompt = createFlashcardPrompt({
        exam,
        subject,
        topic,
        difficulty,
        batchSize: count,
        existingConcepts,
      });

      const text = await aiRunnerService.runAiWithFallback(prompt, {
        userId,
        userEmail,
        requestType: "flashcard",
      });
      const match = text.match(/\{[\s\S]*\}/);

      if (!match) {
        logger.warn(`Attempt ${attempt}: No JSON found in response`);
        continue;
      }

      const json = JSON.parse(match[0]);
      if (!validateFlashcards(json)) {
        logger.warn(`Attempt ${attempt}: Validation failed`);
        continue;
      }

      const concepts = json.flashcards.map((f) => f.concept);
      const duplicateFlags = await aiRedisService.checkDuplicateConcepts(
        scope,
        concepts,
      );

      const validFlashcards = json.flashcards
        .map((card, idx) =>
          duplicateFlags[idx] ? null : { ...card, subject, difficulty },
        )
        .filter(Boolean);

      if (validFlashcards.length > 0) {
        await aiRedisService.saveConceptHashes(
          scope,
          validFlashcards.map((f) => f.concept),
        );
      }

      return validFlashcards;
    } catch (error) {
      logger.warn(`Attempt ${attempt} failed:`, error.message);
      if (attempt === MAX_ATTEMPTS) return [];
      continue;
    }
  }
  return [];
};

const generateFlashcards = async ({
  userId,
  userEmail,
  exam,
  subjects,
  topic,
  batchSize = 20,
  isNewContext = false,
}) => {
  if (!userId) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  if (isNewContext) {
    await aiRedisService.resetUserFlashCache(userId);
  }

  const scope = { userId, exam, topic };
  const normalisedSubjects = subjects.split(",").map((s) => s.trim());

  const difficultyPlan = buildDifficultyMix(batchSize);
  const subjectPlan = buildSubjectDistribution(normalisedSubjects, batchSize);

  const flashcards = [];

  const numBatches = Math.ceil(batchSize / MAX_ITEMS_PER_REQUEST);

  for (let i = 0; i < numBatches; i++) {
    const startIdx = i * MAX_ITEMS_PER_REQUEST;
    const endIdx = Math.min(startIdx + MAX_ITEMS_PER_REQUEST, batchSize);
    const batchCount = endIdx - startIdx;

    const batchSubjects = subjectPlan.slice(startIdx, endIdx);
    const batchDifficulties = difficultyPlan.slice(startIdx, endIdx);

    const subject = getMostFrequent(batchSubjects);
    const difficulty = getMostFrequent(batchDifficulties);

    const batchResult = await generateFlashcardBatch({
      exam,
      subject,
      topic,
      difficulty,
      count: batchCount,
      scope,
      existingConcepts: flashcards.map((f) => f.concept),
      userId,
      userEmail,
    });

    batchResult.forEach((flashcard, idx) => {
      if (startIdx + idx < batchSize) {
        flashcard.subject = batchSubjects[idx] || subject;
        flashcard.difficulty = batchDifficulties[idx] || difficulty;
      }
    });

    flashcards.push(...batchResult);
  }

  logger.info(`✅ Generated ${flashcards.length}/${batchSize} flashcards`);
  logDistribution(flashcards);

  return flashcards.slice(0, batchSize);
};

export default { generateQuestions, generateFlashcards };
