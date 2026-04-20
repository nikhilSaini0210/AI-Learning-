import createQueue from "../createQueue.js";
import { attachQueueEvents } from "../queueEvents.js";

const paymentQueue = createQueue("payment-reaminders");
const userQueue = createQueue("user-upgrades");

[paymentQueue, userQueue].forEach(attachQueueEvents);

export { paymentQueue, userQueue };
