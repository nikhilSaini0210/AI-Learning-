import logger from "../../utils/logger.js";
import { paymentQueue, userQueue } from "./queueInstances.js";

export const shutdownPaymentScheduler = async () => {
  try {
    logger.info("Shutting down payment scheduler queue...");
    await paymentQueue.close();
    await userQueue.close();
    logger.info("Payment scheduler queue closed successfully");
  } catch (error) {
    logger.error("Error closing payment scheduler queue:", error);
    throw error;
  }
};
