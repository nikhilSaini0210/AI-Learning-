import QuestionBank from "../models/QuestionBank.js";
import logger from "../utils/logger.js";

const DEFAULT_LIMIT = 15;

/**
 * Retrieves relevant published past questions for use as AI prompt examples.
 * Uses MongoDB text search on topic + keywords, filtered by examId + subjectId.
 *
 * Returns empty array (graceful fallback) if no questions found.
 */
const getRelevantQuestions = async ({
  examId,
  subjectId,
  topic = "",
  difficulty = null,
  limit = DEFAULT_LIMIT,
}) => {
  if (!examId || !subjectId) {
    logger.warn("[KnowledgeBase] Missing examId or subjectId — skipping retrieval");
    return [];
  }

  try {
    const baseFilter = {
      examId,
      subjectId,
      status: "published",
    };

    let questions = [];

    // Try text search first if topic is provided
    if (topic && topic.trim().length > 0) {
      const searchQuery = {
        ...baseFilter,
        $text: { $search: topic },
      };

      questions = await QuestionBank.find(searchQuery, {
        score: { $meta: "textScore" },
        question: 1,
        options: 1,
        answer: 1,
        explanation: 1,
        difficulty: 1,
        topic: 1,
        keywords: 1,
      })
        .sort({ score: { $meta: "textScore" } })
        .limit(limit * 2) // fetch extra, then filter by difficulty if needed
        .lean();

      // Prefer matching difficulty — boost those to front
      if (difficulty && questions.length > 0) {
        const matching = questions.filter((q) => q.difficulty === difficulty);
        const others = questions.filter((q) => q.difficulty !== difficulty);
        questions = [...matching, ...others];
      }

      questions = questions.slice(0, limit);
    }

    // Fallback: if text search yields nothing, grab recent published questions
    // for the same exam + subject (at least provides style context)
    if (questions.length === 0) {
      questions = await QuestionBank.find(baseFilter, {
        question: 1,
        options: 1,
        answer: 1,
        explanation: 1,
        difficulty: 1,
        topic: 1,
        keywords: 1,
      })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
    }

    if (questions.length === 0) {
      logger.warn(
        `[KnowledgeBase] No published questions for exam=${examId} subject=${subjectId}. ` +
          `AI will generate without reference examples.`
      );
    } else {
      logger.info(
        `[KnowledgeBase] Retrieved ${questions.length} reference questions for exam=${examId} subject=${subjectId} topic="${topic}"`
      );
    }

    return questions;
  } catch (error) {
    // Non-fatal: log and return empty array so AI generation still works
    logger.error(`[KnowledgeBase] Retrieval failed: ${error.message}`);
    return [];
  }
};

export default { getRelevantQuestions };
