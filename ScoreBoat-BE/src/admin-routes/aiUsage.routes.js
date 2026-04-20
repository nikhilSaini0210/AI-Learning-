import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import aiUsageController from "../admin-controllers/aiUsage.controller.js";

const router = express.Router();

// All routes require authentication and admin role
router.use(requireAuth, requireAdmin);

/**
 * @route   GET /api/v1/admin/ai-usage/stats
 * @desc    Get AI usage statistics for date range
 * @access  Admin only
 * @query   startDate, endDate
 */
router.get("/ai-usage/stats", aiUsageController.getAiUsageStats);

/**
 * @route   GET /api/v1/admin/ai-usage/logs
 * @desc    Get paginated AI usage logs
 * @access  Admin only
 * @query   startDate, endDate, userId, provider, model, requestType, status, page, limit
 */
router.get("/ai-usage/logs", aiUsageController.getAiUsageLogs);

/**
 * @route   GET /api/v1/admin/ai-usage/projection
 * @desc    Get cost projection for current month
 * @access  Admin only
 */
router.get("/ai-usage/projection", aiUsageController.getCostProjection);

/**
 * @route   GET /api/v1/admin/ai-usage/summary
 * @desc    Get AI usage summary (today, yesterday, last 7 days, last 30 days)
 * @access  Admin only
 */
router.get("/ai-usage/summary", aiUsageController.getAiUsageSummary);

export default router;
