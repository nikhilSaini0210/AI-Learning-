import topicIndexService from "../../services/topicIndex.service.js";
import logger from "../../utils/logger.js";

export const rebuildAllTopicIndexesWorker = async (job) => {
  logger.info("[TopicIndex] Nightly rebuild job started");
  const result = await topicIndexService.buildAllIndexes();
  logger.info(
    `[TopicIndex] Nightly rebuild complete — built: ${result.built}, failed: ${result.failed}`,
  );
  return result;
};
