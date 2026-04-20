import cron from "node-cron";
import logger from "../../utils/logger.js";
import TopicIndex from "../../models/TopicIndex.js";
import topicIndexService from "../../services/topicIndex.service.js";
import { REBUILD_CRON } from "./constants.js";

let scheduledTask = null;

const initializeTopicIndexScheduler = async () => {
  // Schedule nightly rebuild using node-cron (runs in-process, no Bull worker needed)
  scheduledTask = cron.schedule(REBUILD_CRON, async () => {
    logger.info("[TopicIndex:scheduler] Nightly rebuild triggered");
    try {
      const result = await topicIndexService.buildAllIndexes();
      logger.info(
        `[TopicIndex:scheduler] Nightly rebuild complete — built: ${result.built}, failed: ${result.failed}`,
      );
    } catch (err) {
      logger.error("[TopicIndex:scheduler] Nightly rebuild failed:", err.message);
    }
  });

  logger.info(`[TopicIndex:scheduler] Nightly rebuild scheduled → ${REBUILD_CRON}`);

  // Bootstrap: if no indexes exist yet (first deploy or wiped collection),
  // run buildAllIndexes directly in-process so the cache is warm immediately.
  const count = await TopicIndex.countDocuments();
  if (count === 0) {
    logger.info("[TopicIndex:scheduler] No indexes found — running bootstrap rebuild in-process");
    topicIndexService.buildAllIndexes().catch((err) =>
      logger.error("[TopicIndex:scheduler] Bootstrap rebuild failed:", err.message),
    );
  }
};

const shutdownTopicIndexScheduler = () => {
  if (scheduledTask) {
    scheduledTask.stop();
    logger.info("[TopicIndex:scheduler] Nightly cron stopped");
  }
};

/**
 * Trigger a one-off rebuild immediately (e.g. from admin endpoint or after bulk upload).
 */
const triggerTopicIndexRebuild = () => topicIndexService.buildAllIndexes();

export { initializeTopicIndexScheduler, shutdownTopicIndexScheduler, triggerTopicIndexRebuild };
