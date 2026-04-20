import crypto from "crypto";
import { redisClient } from "../utils/redisClient.js";
import { secondsUntilMidnight } from "../utils/time.js";

const CACHE_KEYS = {
  flash: "flash",
  quiz: "quiz",
};

const baseKey = (type, userId) => `${type}:${userId}`;

const scopedKey = ({ userId, exam, topic, type }) =>
  `${baseKey(type, userId)}:${exam}:${topic}`;

const hashText = (text) =>
  crypto.createHash("sha256").update(text.trim().toLowerCase()).digest("hex");

//QUESTION
const resetUserQuizCache = async (userId) => {
  const keys = await redisClient.keys(`${baseKey(CACHE_KEYS.quiz, userId)}:*`);
  if (keys.length) {
    await redisClient.del(keys);
  }
};

const isDuplicateQuestion = async (scope, questionText) => {
  const qHash = hashText(questionText);
  return (
    (await redisClient.sismember(
      scopedKey({ ...scope, type: CACHE_KEYS.quiz }),
      qHash
    )) === 1
  );
};

const saveQuestionHash = async (scope, questionText) => {
  const key = scopedKey({ ...scope, type: CACHE_KEYS.quiz });
  const qHash = hashText(questionText);

  const pipeline = redisClient.pipeline();
  pipeline.sadd(key, qHash);
  pipeline.expire(key, secondsUntilMidnight());
  await pipeline.exec();
};

const checkDuplicateQuestions = async (scope, questionTexts) => {
  if (!questionTexts || questionTexts.length === 0) {
    return [];
  }
  const key = scopedKey({ ...scope, type: CACHE_KEYS.quiz });
  const qHashes = questionTexts.map(hashText);

  const pipeline = redisClient.pipeline();
  qHashes.forEach((hash) => pipeline.sismember(key, hash));

  const results = await pipeline.exec();
  return results.map(([err, result]) => {
    if (err) {
      console.error("Redis check error: ", err);
      return false;
    }
    return result === 1;
  });
};

const saveQuestionHashes = async (scope, questionTexts) => {
  if (!questionTexts || questionTexts.length === 0) return;

  const key = scopedKey({ ...scope, type: CACHE_KEYS.quiz });
  const hashes = questionTexts.map(hashText);

  const pipeline = redisClient.pipeline();
  hashes.forEach((hash) => pipeline.sadd(key, hash));
  pipeline.expire(key, secondsUntilMidnight());
  await pipeline.exec();
};

//FLASHCARDS
const resetUserFlashCache = async (userId) => {
  const keys = await redisClient.keys(`${baseKey(CACHE_KEYS.flash, userId)}:*`);
  if (keys.length) {
    await redisClient.del(keys);
  }
};

const isDuplicateConcept = async (scope, concept) => {
  const qHash = hashText(concept);
  return (
    (await redisClient.sismember(
      scopedKey({ ...scope, type: CACHE_KEYS.flash }),
      qHash
    )) === 1
  );
};

const saveConceptnHash = async (scope, concept) => {
  const key = scopedKey({ ...scope, type: CACHE_KEYS.flash });
  const qHash = hashText(concept);

  const pipeline = redisClient.pipeline();
  pipeline.sadd(key, qHash);
  pipeline.expire(key, secondsUntilMidnight());
  await pipeline.exec();
};

const checkDuplicateConcepts = async (scope, concepts) => {
  if (!concepts || concepts.length === 0) return [];

  const key = scopedKey({ ...scope, type: CACHE_KEYS.flash });
  const hashes = concepts.map(hashText);

  const pipeline = redisClient.pipeline();
  hashes.forEach((hash) => pipeline.sismember(key, hash));

  const results = await pipeline.exec();
  return results.map(([err, result]) => {
    if (err) {
      console.error("Redis check error:", err);
      return false;
    }
    return result === 1;
  });
};

const saveConceptHashes = async (scope, concepts) => {
  if (!concepts || concepts.length === 0) return;

  const key = scopedKey({ ...scope, type: CACHE_KEYS.flash });
  const hashes = concepts.map(hashText);

  const pipeline = redisClient.pipeline();
  hashes.forEach((hash) => pipeline.sadd(key, hash));
  pipeline.expire(key, secondsUntilMidnight());
  await pipeline.exec();
};

export default {
  // Question methods
  resetUserQuizCache,
  isDuplicateQuestion,
  saveQuestionHash,
  checkDuplicateQuestions,
  saveQuestionHashes,

  // Flashcard methods
  resetUserFlashCache,
  isDuplicateConcept,
  saveConceptnHash,
  checkDuplicateConcepts,
  saveConceptHashes,
};
