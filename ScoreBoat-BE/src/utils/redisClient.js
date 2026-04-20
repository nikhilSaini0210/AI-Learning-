import Redis from "ioredis";
import logger from "./logger.js";
import config from "../config/index.js";

const redisClient = new Redis(config.redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    logger.warn(`Redis retry attempt ${times}, waiting ${delay}ms`);
    return delay;
  },
  reconnectOnError: (err) => {
    logger.error("Redis reconnect on error:", err.message);
    return true; 
  },
  connectTimeout: 10000,
  keepAlive: 30000,
  lazyConnect: false,
});

redisClient.on("connect", () => {
  logger.info("Redis connected");
});

redisClient.on("ready", () => {
  logger.info("Redis ready");
});

redisClient.on("error", (err) => {
  logger.error("Redis error:", err.message);
});

redisClient.on("close", () => {
  logger.warn("Redis connection closed");
});

redisClient.on("reconnecting", () => {
  logger.info("Redis reconnecting...");
});

export { redisClient };
