const REMINDER_INTERVALS = [
  { hours: 2, attempt: 1 },
  { hours: 24, attempt: 2 },
  { hours: 72, attempt: 3 },
];


const MAX_REMINDER_HOURS = 74;
const UPGRADE_BATCH_SIZE = 50;
const REMINDER_WINDOW_HOURS = 2;

const BUCKET_MS = {
  paymentSend: 2 * 60 * 60 * 1000,
  upgradeSend: 7 * 24 * 60 * 60 * 1000,
};

const REPEAT = {
  paymentScan: { cron: "0 */2 * * *" },
  cancelOld: { cron: "0 2 * * *" },
  upgradeScan: { cron: "0 10 * * 1" },
};

const JOB_OPTIONS = {
  scan: {
    attempts: 1,
    removeOnComplete: true,
    removeOnFail: { count: 10 },
    timeout: 60000,
  },

  paymentSend: {
    attempts: 5,
    backoff: { type: "exponential", delay: 10000 },
    removeOnComplete: { count: 500, age: 86400 },
    removeOnFail: { count: 200, age: 86400 * 7 },
    timeout: 30000,
  },

  cancelOld: {
    attempts: 3,
    backoff: { type: "fixed", delay: 30000 },
    removeOnComplete: true,
    removeOnFail: { count: 10 },
    timeout: 60000,
  },

  upgradeSend: {
    attempts: 5,
    backoff: { type: "exponential", delay: 10000 },
    removeOnComplete: { count: 500, age: 86400 },
    removeOnFail: { count: 200, age: 86400 * 7 },
    timeout: 30000,
  },
};

const JOB = {
  PAYMENT_SCAN: "payment:reminders:scan",
  PAYMENT_SEND: "payment:reminder:send",
  CANCEL_OLD: "payment:cancel-old",
  UPGRADE_SCAN: "user:upgrade:scan",
  UPGRADE_SEND: "user:upgrade:send",
};

export {
  REMINDER_INTERVALS,
  MAX_REMINDER_HOURS,
  UPGRADE_BATCH_SIZE,
  REPEAT,
  JOB_OPTIONS,
  JOB,
  BUCKET_MS,
  REMINDER_WINDOW_HOURS,
};
