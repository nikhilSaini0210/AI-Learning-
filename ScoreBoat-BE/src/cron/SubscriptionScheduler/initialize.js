import logger from "../../utils/logger.js";
import { JOB_OPTIONS, SUB_JOB } from "./constants.js";
import { subscriptionQueue } from "./queueInstances.js";
import { recoverExpiryJobs, registerRepeatableJobs } from "./register.js";

const initializeSubscriptionJobs = async () => {
  console.log(
    "<===================== Initializing Subscription System =====================>",
  );

  await registerRepeatableJobs();
  await recoverExpiryJobs();

  console.log(
    "<===================== Subscription System Initialization Complete =====================>",
  );

  logger.info("✅ Subscription scheduler initialized");
};

const triggerMonthlyReset = () =>
  subscriptionQueue.add(
    SUB_JOB.MONTHLY_RESET,
    {},
    {
      ...JOB_OPTIONS.monthlyReset,
      jobId: `manual:monthly-reset:${Date.now()}`,
    },
  );

const triggerWeeklyReset = () =>
  subscriptionQueue.add(
    SUB_JOB.WEEKLY_RESET,
    {},
    { ...JOB_OPTIONS.weeklyReset, jobId: `manual:weekly-reset:${Date.now()}` },
  );

export { initializeSubscriptionJobs, triggerMonthlyReset, triggerWeeklyReset };
