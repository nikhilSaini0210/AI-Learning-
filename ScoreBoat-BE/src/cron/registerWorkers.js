import logger from "../utils/logger.js";

// Subscription queue workers
import { subscriptionQueue } from "./SubscriptionScheduler/queueInstances.js";
import { SUB_JOB } from "./SubscriptionScheduler/constants.js";
import {
  mothlyResetWorker,
  subssubscriptionExpireWorker,
  weeklyResetWorker,
} from "./SubscriptionScheduler/workers.js";

// Payment queue workers
import { paymentQueue, userQueue } from "./paymentScheduler/queueInstances.js";
import { JOB } from "./paymentScheduler/constants.js";
import {
  cancelOldPaymentsWorker,
  paymentScanWorker,
  paymentSendWorker,
  upgradeScanWorker,
  upgradeSendWorker,
} from "./paymentScheduler/worker.js";

// User block cleanup worker
import userBlockCleanupQueue from "./userBlockCleanup/queues.js";
import processBlockedUsers from "./userBlockCleanup/processor.js";

const CONCURRENCY = {
  payment: 5,
  subscription: 10,
  userUpgrade: 10,
  blockCleanup: 5,
};

export const registerAllWorkers = () => {
  // Subscription workers
  subscriptionQueue.process(
    SUB_JOB.EXPIRE,
    CONCURRENCY.subscription,
    subssubscriptionExpireWorker,
  );
  subscriptionQueue.process(
    SUB_JOB.MONTHLY_RESET,
    1,
    mothlyResetWorker,
  );
  subscriptionQueue.process(
    SUB_JOB.WEEKLY_RESET,
    1,
    weeklyResetWorker,
  );

  // Payment workers
  paymentQueue.process(JOB.PAYMENT_SCAN, 1, paymentScanWorker);
  paymentQueue.process(JOB.PAYMENT_SEND, CONCURRENCY.payment, paymentSendWorker);
  paymentQueue.process(JOB.CANCEL_OLD, 1, cancelOldPaymentsWorker);

  // User upgrade workers
  userQueue.process(JOB.UPGRADE_SCAN, 1, upgradeScanWorker);
  userQueue.process(JOB.UPGRADE_SEND, CONCURRENCY.userUpgrade, upgradeSendWorker);

  // Block cleanup worker
  userBlockCleanupQueue.process(CONCURRENCY.blockCleanup, processBlockedUsers);

  logger.info("All Bull queue workers registered");
};

export const getAllQueues = () => [
  subscriptionQueue,
  paymentQueue,
  userQueue,
  userBlockCleanupQueue,
];
