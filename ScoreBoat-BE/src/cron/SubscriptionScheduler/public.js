import logger from "../../utils/logger.js";
import { JOB_OPTIONS, SUB_JOB } from "./constants.js";
import { expiryJobId } from "./helper.js";
import { subscriptionQueue } from "./queueInstances.js";

const schedulerExpiryJob = async (subscription) => {
  if (!subscription.expiryDate) {
    // FREE plan — lifetime, nothing to schedule
    logger.debug(
      `[subscription:scheduler] No expiry for sub ${subscription._id} (FREE), skipping`,
    );
    return;
  }

  const jobId = expiryJobId(subscription._id);
  const delay = new Date(subscription.expiryDate).getTime() - Date.now();

  if (delay <= 0) {
    // Already expired — process immediately
    logger.warn(
      `[subscription:scheduler] Sub ${subscription._id} already expired, scheduling immediate job`,
    );
    await subscriptionQueue.add(
      SUB_JOB.EXPIRE,
      {
        subscriptionId: subscription._id.toString(),
        userId: subscription.userId.toString(),
      },
      { ...JOB_OPTIONS.expire, jobId, delay: 0 },
    );
    return;
  }

  // Remove any existing expiry job (handles renewals / plan changes)
  const existing = await subscriptionQueue.getJob(jobId);
  if (existing) {
    await existing.remove();
    logger.info(
      `[subscription:scheduler] Removed old expiry job for sub ${subscription._id}`,
    );
  }

  await subscriptionQueue.add(
    SUB_JOB.EXPIRE,
    {
      subscriptionId: subscription._id.toString(),
      userId: subscription.userId.toString(),
    },
    { ...JOB_OPTIONS.expire, jobId, delay },
  );

  const expiresAt = new Date(subscription.expiryDate).toISOString();
  logger.info(
    `[subscription:scheduler] Expiry job scheduled for sub ${subscription._id} at ${expiresAt} (delay: ${Math.round(delay / 60_000)} min)`,
  );
};

const cancelExpiryJob = async (subscriptionId) => {
  const jobId = expiryJobId(subscriptionId);
  const existing = await subscriptionQueue.getJob(jobId);
  if (existing) {
    await existing.remove();
    logger.info(
      `[subscription:scheduler] Cancelled expiry job for sub ${subscriptionId}`,
    );
  }
};

export { schedulerExpiryJob, cancelExpiryJob };
