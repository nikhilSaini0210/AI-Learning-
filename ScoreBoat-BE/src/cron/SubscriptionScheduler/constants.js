const SUB_JOB = {
  EXPIRE: "subscription:expire",
  MONTHLY_RESET: "subscription:monthly-reset",
  WEEKLY_RESET: "subscription:weekly-reset",
};

const JOB_OPTIONS = {
  expire: {
    attempts: 3,
    backoff: { type: "exponential", delay: 30000 },
    removeOnComplete: { count: 100, age: 86400 * 7 },
    removeOnFail: { count: 50, age: 86400 * 30 },
    timeout: 30000,
  },
  monthlyReset: {
    attempts: 3,
    backoff: { type: "fixed", delay: 60000 },
    removeOnComplete: true,
    removeOnFail: { count: 10 },
    timeout: 120000,
  },
  weeklyReset: {
    attempts: 3,
    backoff: { type: "fixed", delay: 60000 },
    removeOnComplete: true,
    removeOnFail: { count: 10 },
    timeout: 120000,
  },
};

export { SUB_JOB, JOB_OPTIONS };
