import QuestionBank from "../models/QuestionBank.js";
import TopicIndex from "../models/TopicIndex.js";
import cache, { CACHE_KEYS, CACHE_TTL } from "../utils/cacheService.js";
import logger from "../utils/logger.js";

/**
 * Runs MongoDB aggregation over published questions for one topic,
 * computes stats, and upserts the result into the TopicIndex collection.
 * Returns the built index data object (or null if no published questions exist).
 */
const buildTopicIndex = async ({ examId, subjectId, topic }) => {
  const [result] = await QuestionBank.aggregate([
    { $match: { examId, subjectId, topic, status: "published" } },
    {
      $group: {
        _id: null,
        questionCount: { $sum: 1 },
        easyCount: {
          $sum: { $cond: [{ $eq: ["$difficulty", "easy"] }, 1, 0] },
        },
        mediumCount: {
          $sum: { $cond: [{ $eq: ["$difficulty", "medium"] }, 1, 0] },
        },
        hardCount: {
          $sum: { $cond: [{ $eq: ["$difficulty", "hard"] }, 1, 0] },
        },
        allKeywords: { $push: "$keywords" },
        wordCounts: {
          $push: { $size: { $split: ["$question", " "] } },
        },
        sampleQuestion: { $first: "$question" },
      },
    },
  ]);

  // No published questions yet for this topic — nothing to index
  if (!result) return null;

  // Compute top 15 keywords by frequency across all questions in this topic
  const freq = {};
  result.allKeywords.flat().forEach((k) => {
    if (k) freq[k] = (freq[k] || 0) + 1;
  });
  const topKeywords = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([k]) => k);

  const avgLen = result.wordCounts.length
    ? Math.round(
        result.wordCounts.reduce((s, c) => s + c, 0) / result.wordCounts.length,
      )
    : 0;

  const styleSummary = `~${avgLen} words avg, key themes: ${topKeywords.slice(0, 3).join(", ")}`;

  const indexData = {
    examId,
    subjectId,
    topic,
    questionCount: result.questionCount,
    difficultyDistribution: {
      easy: result.easyCount,
      medium: result.mediumCount,
      hard: result.hardCount,
    },
    topKeywords,
    avgQuestionLength: avgLen,
    sampleQuestion: result.sampleQuestion || "",
    styleSummary,
    lastBuiltAt: new Date(),
  };

  await TopicIndex.findOneAndUpdate(
    { examId, subjectId, topic },
    indexData,
    { upsert: true, new: true, runValidators: false },
  );

  logger.info(
    `[TopicIndex] Built index for ${examId}/${subjectId}/${topic} — ${result.questionCount} questions`,
  );

  return indexData;
};

/**
 * Cache-aside lookup:
 * 1. Redis hit → return cached data (~1ms)
 * 2. MongoDB hit → cache it → return
 * 3. Both miss → build from aggregation → cache → return
 * Returns null if topic has 0 published questions.
 */
const getTopicIndex = async ({ examId, subjectId, topic }) => {
  const cacheKey = CACHE_KEYS.topicIndex(examId, subjectId, topic);

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  let indexData = await TopicIndex.findOne({ examId, subjectId, topic }).lean();

  if (!indexData) {
    indexData = await buildTopicIndex({ examId, subjectId, topic });
  }

  if (indexData) {
    await cache.set(cacheKey, indexData, CACHE_TTL.TOPIC_INDEX);
  }

  return indexData;
};

/**
 * Removes a topic's index from both Redis and MongoDB.
 * Called after publish/unpublish/delete mutations on questions.
 * The next getTopicIndex call will rebuild from scratch.
 */
const invalidateTopicIndex = async ({ examId, subjectId, topic }) => {
  const cacheKey = CACHE_KEYS.topicIndex(examId, subjectId, topic);
  await Promise.all([
    cache.del(cacheKey),
    TopicIndex.deleteOne({ examId, subjectId, topic }),
  ]);
  logger.info(`[TopicIndex] Invalidated: ${examId}/${subjectId}/${topic}`);
};

/**
 * Full rebuild of all topic indexes.
 * Called by the nightly cron job.
 * Iterates every unique (examId, subjectId, topic) combination that has
 * at least one published question, builds the index, and warms Redis cache.
 */
const buildAllIndexes = async () => {
  logger.info("[TopicIndex] Starting full rebuild...");

  // Wipe all existing indexes (MongoDB + Redis) so stale entries for
  // fully-depublished topics do not persist after the rebuild.
  await Promise.all([
    TopicIndex.deleteMany({}),
    cache.delPattern("topic_index:*"),
  ]);

  const combinations = await QuestionBank.aggregate([
    { $match: { status: "published" } },
    {
      $group: {
        _id: { examId: "$examId", subjectId: "$subjectId", topic: "$topic" },
      },
    },
  ]);

  logger.info(`[TopicIndex] Found ${combinations.length} unique topic combinations`);

  let built = 0;
  let failed = 0;

  for (const { _id: { examId, subjectId, topic } } of combinations) {
    try {
      const indexData = await buildTopicIndex({ examId, subjectId, topic });
      if (indexData) {
        await cache.set(
          CACHE_KEYS.topicIndex(examId, subjectId, topic),
          indexData,
          CACHE_TTL.TOPIC_INDEX,
        );
      }
      built++;
    } catch (err) {
      logger.error(
        `[TopicIndex] Build failed for ${examId}/${subjectId}/${topic}: ${err.message}`,
      );
      failed++;
    }
  }

  logger.info(`[TopicIndex] Rebuild complete — built: ${built}, failed: ${failed}`);
  return { built, failed };
};

export default { buildTopicIndex, getTopicIndex, invalidateTopicIndex, buildAllIndexes };
