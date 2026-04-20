import logger from "../../utils/logger.js";
import { subscriptionQueue } from "./queueInstances.js";

export const shutdownSubscription = async () => {
  try {
    logger.info("Shutting down subscription queue...");
    await subscriptionQueue.close();
    logger.info("Subscription queue closed successfully");
  } catch (error) {
    logger.error("Error closing subscription queue:", error);
    throw error;
  }
};
