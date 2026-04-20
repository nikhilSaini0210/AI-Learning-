import User from "../../models/User.js";
import logger from "../../utils/logger.js";
import userBlockCleanupQueue from "./queues.js";
import scheduler from "./scheduler.js";
import { unblockUser } from "./unblock.service.js";

export const initializeBlockCleanup = async () => {
  try {

    console.log("<===================== Initializing Block Cleanup System =====================>");

    logger.info("Initializing block cleanup system...");

    const isReady = await Promise.race([
      userBlockCleanupQueue.isReady().then(() => true),
      new Promise((resolve) => setTimeout(() => resolve(false), 10000)),
    ]);

    if (!isReady) {
      throw new Error("Queue failed to become ready within 10 seconds");
    }

    logger.info("Queue is ready");
    logger.info("Skipping queue cleaning on startup");

    try {
      await userBlockCleanupQueue.clean(24 * 60 * 60 * 1000, "completed");
      await userBlockCleanupQueue.clean(7 * 24 * 60 * 60 * 1000, "failed");
      logger.info("Queue cleaned successfully");
    } catch (cleanError) {
      logger.warn("Queue cleaning failed (non-critical):", cleanError.message);
    }

    const now = new Date();

    const blockedUsers = await User.find({
      temporaryBlockedUntil: { $ne: null },
    }).select("_id, username email temporaryBlockedUntil");

    logger.info(`Found ${blockedUsers.length} users with temporary blocks`);

    let scheduledCount = 0;
    let expiredCount = 0;

    for (const user of blockedUsers) {
      const unblockTime = new Date(user.temporaryBlockedUntil);

      if (unblockTime <= now) {
        await unblockUser(user._id, true);
        expiredCount++;
      } else {
        await scheduler.scheduleUserUnblock(user._id, unblockTime);
        scheduledCount++;
      }
    }

    logger.info(
      `Block cleanup initialized: ${scheduledCount} scheduled, ${expiredCount} immediately unblocked`,
    );

    console.log("<===================== Block Cleanup System Initialization Complete =====================>");
  } catch (error) {
    logger.error("Error initializing block cleanup system:", error);
    throw error;
  }
};
