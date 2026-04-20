import express from "express";
import { createBullBoard } from "@bull-board/api";
import { BullAdapter } from "@bull-board/api/bullAdapter";
import { ExpressAdapter } from "@bull-board/express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import dashboardController from "../admin-controllers/dashboard.controller.js";
import cache from "../utils/cacheService.js";
import { subscriptionQueue } from "../cron/SubscriptionScheduler/queueInstances.js";
import { paymentQueue, userQueue } from "../cron/paymentScheduler/queueInstances.js";
import userBlockCleanupQueue from "../cron/userBlockCleanup/queues.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/dashboard", dashboardController.getAnalytics);

router.post("/cache/flush", async (req, res) => {
  await cache.flush();
  res.json({ success: true, message: "Cache flushed" });
});

router.get("/cache/stats", async (req, res) => {
  res.json({ success: true, data: cache.getStats() });
});

// Bull Board — queue monitoring UI at /api/v1/admin/queues
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/api/v1/admin/queues");

createBullBoard({
  queues: [
    new BullAdapter(subscriptionQueue),
    new BullAdapter(paymentQueue),
    new BullAdapter(userQueue),
    new BullAdapter(userBlockCleanupQueue),
  ],
  serverAdapter,
});

router.use("/queues", serverAdapter.getRouter());

export default router;
