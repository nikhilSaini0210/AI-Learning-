import createQueue from "../createQueue.js";
import { attachQueueEvents } from "../queueEvents.js";

const subscriptionQueue = createQueue("subscription-tasks-queue");

attachQueueEvents(subscriptionQueue);

export { subscriptionQueue };
