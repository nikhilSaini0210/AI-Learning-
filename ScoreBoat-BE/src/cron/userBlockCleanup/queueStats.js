import logger from "../../utils/logger.js";
import userBlockCleanupQueue from "./queues.js";

export const getQueueStats = async () => {
  try {
    const counts = await userBlockCleanupQueue.getJobCounts();
    const waiting = await userBlockCleanupQueue.getWaiting();
    const delayed = await userBlockCleanupQueue.getDelayed();
    const active = await userBlockCleanupQueue.getActive();
    const failed = await userBlockCleanupQueue.getFailed();
    return {
      counts,
      jobs: {
        waiting: waiting.length,
        delayed: delayed.length,
        active: active.length,
        failed: failed.length,
      },
      nextJobs: delayed.slice(0, 5).map((job) => ({
        jobId: job.id,
        userId: job.data.userId,
        scheduledFor: job.data.scheduledFor,
        delay: job.opts.delay,
      })),
    };
  } catch (error) {
    logger.error("Error getting queue stats:", error);
    throw error;
  }
};
