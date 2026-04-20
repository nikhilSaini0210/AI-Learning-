import logger from "../../utils/logger.js";
import { JOB, JOB_OPTIONS, REPEAT } from "./constants.js";
import { paymentQueue, userQueue } from "./queueInstances.js";

const registerRepeatableJobs = async () => {
  const register = async (queue, jobName, data, opts, repeatOpts) => {
    const existing = await queue.getRepeatableJobs();
    for (const rJob of existing) {
      if (rJob.name === jobName) {
        await queue.removeRepeatableByKey(rJob.key);
        logger.info(
          `[scheduler] Removed stale repeatable "${jobName}" (was: ${rJob.cron})`,
        );
      }
    }

    await queue.add(jobName, data, { ...opts, repeat: repeatOpts });
    logger.info(`[scheduler] Registered "${jobName}" → ${repeatOpts.cron}`);
  };

  await register(
    paymentQueue,
    JOB.PAYMENT_SCAN,
    {},
    JOB_OPTIONS.scan,
    REPEAT.paymentScan,
  );
  await register(
    paymentQueue,
    JOB.CANCEL_OLD,
    {},
    JOB_OPTIONS.cancelOld,
    REPEAT.cancelOld,
  );
  await register(
    userQueue,
    JOB.UPGRADE_SCAN,
    {},
    JOB_OPTIONS.scan,
    REPEAT.upgradeScan,
  );
};

const triggerPaymentReminders = () =>
  paymentQueue.add(
    JOB.PAYMENT_SCAN,
    {},
    { ...JOB_OPTIONS.scan, jobId: `manual:payment:scan:${Date.now()}` },
  );

const triggerOldPaymentCancellation = () =>
  paymentQueue.add(
    JOB.CANCEL_OLD,
    {},
    { ...JOB_OPTIONS.cancelOld, jobId: `manual:cancel-old:${Date.now()}` },
  );

const triggerUpgradeReminders = () =>
  userQueue.add(
    JOB.UPGRADE_SCAN,
    {},
    { ...JOB_OPTIONS.scan, jobId: `manual:upgrade:scan:${Date.now()}` },
  );

const initializeScheduledPaymentReminderJobs = async () => {
  console.log(
    "<===================== Initializing Payment Reminder Scheduler =====================>",
  );

  logger.info("Initializing payment reminder scheduler...");
  await registerRepeatableJobs();
  logger.info("✅ All Bull repeatable jobs registered — zero cron dependency");

  console.log(
    "<===================== Payment Reminder Scheduler Initialization Complete =====================>",
  );
};

export {
  initializeScheduledPaymentReminderJobs,
  triggerPaymentReminders,
  triggerOldPaymentCancellation,
  triggerUpgradeReminders,
  paymentQueue,
  userQueue,
};
