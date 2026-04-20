import logger from "../utils/logger.js";

export const attachQueueEvents = (queue) => {
  queue.on("error", (err) => {
    if (!err.message.includes("retry")) {
      logger.error(`[queue:${queue.name}] error: ${err.message}`);
    }
  });

  queue.on("stalled", (job) =>
    logger.warn(
      `[queue:${queue.name}] job ${job.id} "${job.name}" stalled — will be retried`,
    ),
  );

  queue.on("failed", (job, err) =>
    logger.error(
      `[queue:${queue.name}] job ${job.id} "${job.name}" ` +
        `failed (attempt ${job.attemptsMade}/${job.opts.attempts}): ${err.message}`,
    ),
  );

  queue.on("completed", (job) =>
    logger.debug(
      `[queue:${queue.name}] job ${job.id} "${job.name}" completed`,
    ),
  );
};
