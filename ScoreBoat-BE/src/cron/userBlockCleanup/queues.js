import createQueue from "../createQueue.js";
import { attachQueueEvents } from "../queueEvents.js";

const userBlockCleanupQueue = createQueue("user-block-cleanup");

attachQueueEvents(userBlockCleanupQueue);

export default userBlockCleanupQueue;
