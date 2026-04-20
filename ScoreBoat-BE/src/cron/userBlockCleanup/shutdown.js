import logger from "../../utils/logger.js";
import userBlockCleanupQueue from "./queues.js";

export const shutdownBlockCleanup = async () => {
  try {
    logger.info("Shutting down block cleanup queue...");
    await userBlockCleanupQueue.close();
    logger.info("Block cleanup queue closed successfully");
  } catch (error) {
    logger.error("Error closing block cleanup queue:", error);
    throw error;
  }
};
