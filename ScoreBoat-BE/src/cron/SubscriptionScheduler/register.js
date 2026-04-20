import Subscription from "../../models/Subscription.js";
import logger from "../../utils/logger.js";
import { JOB_OPTIONS, SUB_JOB } from "./constants.js";
import { expiryJobId } from "./helper.js";
import { subscriptionQueue } from "./queueInstances.js";

const registerRepeatableJobs = async () => {
  const existing = await subscriptionQueue.getRepeatableJobs();
  for (const rJob of existing) {
    if ([SUB_JOB.MONTHLY_RESET, SUB_JOB.WEEKLY_RESET].includes(rJob.name)) {
      await subscriptionQueue.removeRepeatableByKey(rJob.key);
      logger.info(
        `[subscription:scheduler] Removed stale repeatable "${rJob.name}"`,
      );
    }
  }

  await subscriptionQueue.add(
    SUB_JOB.MONTHLY_RESET,
    {},
    { ...JOB_OPTIONS.monthlyReset, repeat: { cron: "5 0 1 * *" } },
  );
  logger.info(
    `[subscription:scheduler] Registered "${SUB_JOB.MONTHLY_RESET}" → 5 0 1 * *`,
  );

  await subscriptionQueue.add(
    SUB_JOB.WEEKLY_RESET,
    {},
    { ...JOB_OPTIONS.weeklyReset, repeat: { cron: "5 0 * * 1" } },
  );
  logger.info(
    `[subscription:scheduler] Registered "${SUB_JOB.WEEKLY_RESET}" → 5 0 * * 1`,
  );
};

const recoverExpiryJobs = async () => {
  const label = "[subscription:scheduler:recover]";
  logger.info(`${label} Scanning for subscriptions needing expiry jobs...`);

  const subscriptions = await Subscription.find({
    isActive: true,
    planType: { $ne: "FREE" },
    expiryDate: { $ne: null },
  })
    .select("_id userId expiryDate planType")
    .lean();

  logger.info(
    `${label} Found ${subscriptions.length} non-FREE active subscription(s)`,
  );

  let scheduled = 0;
  let immediate = 0;

  for (const sub of subscriptions) {
    const jobId = expiryJobId(sub._id);
    const existing = await subscriptionQueue.getJob(jobId);

    if (existing) {
      const state = await existing.getState();
      if (!["completed", "failed"].includes(state)) {
        continue;
      }
    }

    const delay = new Date(sub.expiryDate).getTime() - Date.now();

    if (delay <= 0) {
      await subscriptionQueue.add(
        SUB_JOB.EXPIRE,
        { subscriptionId: sub._id.toString(), userId: sub.userId.toString() },
        { ...JOB_OPTIONS.expire, jobId, delay: 0 },
      );
      immediate++;
      logger.warn(
        `${label} Sub ${sub._id} expired at ${sub.expiryDate} — scheduling immediate expiry`,
      );
    } else {
      await subscriptionQueue.add(
        SUB_JOB.EXPIRE,
        { subscriptionId: sub._id.toString(), userId: sub.userId.toString() },
        { ...JOB_OPTIONS.expire, jobId, delay },
      );
      scheduled++;
      logger.info(
        `${label} Sub ${sub._id} expiry scheduled at ${sub.expiryDate}`,
      );
    }
  }

  logger.info(
    `${label} Recovery complete — ${scheduled} future, ${immediate} immediate`,
  );
};

export { registerRepeatableJobs, recoverExpiryJobs };
