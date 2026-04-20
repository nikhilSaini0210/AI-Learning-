import logger from "../../utils/logger.js";
import userBlockCleanupQueue from "./queues.js";
import { unblockUser } from "./unblock.service.js";

const scheduleUserUnblock = async (userId, unblockTime) => {
  try {
    const userIdString = userId.toString();
    const delay = unblockTime.getTime() - Date.now();

    if (delay <= 0) {
      logger.info(`Immediate unblock for user ${userIdString}`);
      await unblockUser(userIdString);
      return null;
    }

    await cancelScheduledUnblock(userIdString);

    const job = await userBlockCleanupQueue.add(
      {
        userId: userIdString,
        scheduledFor: unblockTime.toISOString(),
      },
      {
        delay,
        jobId: `unblock-user-${userIdString}`,
        priority: 1,
      },
    );

    logger.info(
      `Scheduled unblock job ${job.id} for user ${userIdString} at ${unblockTime.toISOString()}`,
    );
    return job;
  } catch (error) {
    logger.error(`Error scheduling unblock for user ${userId}:`, error);
    throw error;
  }
};

const cancelScheduledUnblock = async (userId) => {
  try {
    const jobId = `unblock-user-${userId.toString()}`;
    const job = await userBlockCleanupQueue.getJob(jobId);

    if (job) {
      const state = await job.getState();

      if (state === "waiting" || state === "delayed") {
        await job.remove();
        logger.info(`Cancelled scheduled unblock for user ${userId}`);
        return true;
      }

      logger.info(`Job for user ${userId} is in state: ${state}, not removing`);
    }

    return false;
  } catch (error) {
    logger.error(`Error cancelling unblock for user ${userId}:`, error);
    throw error;
  }
};

export default {
  scheduleUserUnblock,
  cancelScheduledUnblock,
};
