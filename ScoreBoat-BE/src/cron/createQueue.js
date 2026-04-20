import Queue from "bull";
import config from "../config/index.js";
import logger from "../utils/logger.js";

const DEFAULT_JOB_OPTIONS = {
  attempts: 3,
  backoff: {
    type: "exponential",
    delay: 5000,
  },
  removeOnComplete: true,
  removeOnFail: false,
};

const DEFAULT_SETTINGS = {
  lockDuration: 30000,
  maxStalledCount: 2,
  guardInterval: 5000,
};

const createQueue = (name, options = {}) => {
  // Parse the Redis URL to check if it's Upstash
  const isUpstash = config.redisUrl.includes("upstash.io");

  const queue = new Queue(name, config.redisUrl, {
    redis: {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      connectTimeout: 30000,
      commandTimeout: 30000,
      ...(isUpstash && {
        tls: {
          rejectUnauthorized: false,
        },
        family: 4,
      }),
      retryStrategy: (times) => {
        if (times > 5) {
          logger.error(
            `Queue [${name}] failed to connect after ${times} attempts`,
          );
          return null;
        }
        const delay = Math.min(times * 1000, 5000);
        logger.info(`Queue [${name}] retry ${times}, waiting ${delay}ms`);
        return delay;
      },
      reconnectOnError: (err) => {
        const reconnectErrors = [
          "READONLY",
          "ECONNRESET",
          "ETIMEDOUT",
          "ENOTFOUND",
        ];
        return reconnectErrors.some((e) => err.message.includes(e));
      },
      enableOfflineQueue: true,
      keepAlive: 30000,
    },
    defaultJobOptions: {
      ...DEFAULT_JOB_OPTIONS,
      ...(options.defaultJobOptions || {}),
    },
    settings: {
      ...DEFAULT_SETTINGS,
      ...(options.settings || {}),
    },
  });

  queue.on("error", (error) => {
    if (!error.message.includes("retry")) {
      logger.error(`Queue [${name}] error:`, error.message);
    }
  });

  return queue;
};

export default createQueue;
