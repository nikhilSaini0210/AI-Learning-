import { redisClient } from "./redisClient.js";
import logger from "./logger.js";
import { cacheHitsTotal, cacheMissesTotal } from "./metrics.js";

let hits = 0;
let misses = 0;

const CACHE_PREFIX = "cache:";

const keyPrefix = (key) => key.split(":")[0] || "unknown";

const cache = {
  async get(key) {
    try {
      const data = await redisClient.get(CACHE_PREFIX + key);
      if (data !== null) {
        hits++;
        cacheHitsTotal.inc({ key_prefix: keyPrefix(key) });
        return JSON.parse(data);
      }
      misses++;
      cacheMissesTotal.inc({ key_prefix: keyPrefix(key) });
      return null;
    } catch (err) {
      logger.error("Cache get error", { key, message: err.message });
      return null;
    }
  },

  async set(key, value, ttlSeconds) {
    try {
      await redisClient.set(
        CACHE_PREFIX + key,
        JSON.stringify(value),
        "EX",
        ttlSeconds,
      );
    } catch (err) {
      logger.error("Cache set error", { key, message: err.message });
    }
  },

  async del(key) {
    try {
      await redisClient.del(CACHE_PREFIX + key);
    } catch (err) {
      logger.error("Cache del error", { key, message: err.message });
    }
  },

  async delPattern(pattern) {
    try {
      const fullPattern = CACHE_PREFIX + pattern;
      let cursor = "0";
      do {
        const [nextCursor, keys] = await redisClient.scan(
          cursor,
          "MATCH",
          fullPattern,
          "COUNT",
          100,
        );
        cursor = nextCursor;
        if (keys.length > 0) {
          await redisClient.del(...keys);
        }
      } while (cursor !== "0");
    } catch (err) {
      logger.error("Cache delPattern error", { pattern, message: err.message });
    }
  },

  async flush() {
    try {
      await cache.delPattern("*");
      logger.info("Cache flushed");
    } catch (err) {
      logger.error("Cache flush error", { message: err.message });
    }
  },

  getStats() {
    const total = hits + misses;
    return {
      hits,
      misses,
      total,
      hitRate: total > 0 ? ((hits / total) * 100).toFixed(1) + "%" : "0%",
    };
  },

  resetStats() {
    hits = 0;
    misses = 0;
  },
};

// Cache key helpers and TTL constants
export const CACHE_KEYS = {
  user: (userId) => `user:${userId}`,
  courses: () => "courses:all",
  exams: (courseId) => `exams:course:${courseId}`,
  subjects: (examId) => `subjects:exam:${examId}`,
  leaderboard: (examId) => `leaderboard:${examId}`,
  plans: () => "plans:all",
  coupons: () => "coupons:all",
  subscription: (userId) => `subscription:${userId}`,
  topicIndex: (examId, subjectId, topic) => `topic_index:${examId}:${subjectId}:${topic}`,
};

export const CACHE_TTL = {
  USER: 60, // 1 min
  COURSES: 300, // 5 min
  EXAMS: 300, // 5 min
  SUBJECTS: 300, // 5 min
  LEADERBOARD: 120, // 2 min
  PLANS: 600, // 10 min
  COUPONS: 600,
  SUBSCRIPTION: 120, // 2 min
  TOPIC_INDEX: 86400, // 24 hr — rebuilt by nightly cron
};

export default cache;
