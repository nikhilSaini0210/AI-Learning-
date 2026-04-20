import createQueue from "../createQueue.js";
import { attachQueueEvents } from "../queueEvents.js";

const topicIndexQueue = createQueue("topic-index-queue");
attachQueueEvents(topicIndexQueue);

export { topicIndexQueue };
