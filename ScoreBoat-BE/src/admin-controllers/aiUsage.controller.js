import aiUsageService from "../admin-services/aiUsage.service.js";

/**
 * Get AI usage statistics
 * GET /api/v1/admin/ai-usage/stats
 */
export const getAiUsageStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const stats = await aiUsageService.getAiUsageStats({
      startDate,
      endDate,
    });

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get AI usage logs with pagination
 * GET /api/v1/admin/ai-usage/logs
 */
export const getAiUsageLogs = async (req, res, next) => {
  try {
    const {
      startDate,
      endDate,
      userId,
      provider,
      model,
      requestType,
      status,
      page,
      limit,
    } = req.query;

    const result = await aiUsageService.getAiUsageLogs({
      startDate,
      endDate,
      userId,
      provider,
      model,
      requestType,
      status,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });

    res.status(200).json({
      success: true,
      data: result.logs,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get cost projection for current month
 * GET /api/v1/admin/ai-usage/projection
 */
export const getCostProjection = async (req, res, next) => {
  try {
    const projection = await aiUsageService.getCostProjection();

    res.status(200).json({
      success: true,
      data: projection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get AI usage summary
 * GET /api/v1/admin/ai-usage/summary
 */
export const getAiUsageSummary = async (req, res, next) => {
  try {
    const summary = await aiUsageService.getAiUsageSummary();

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAiUsageStats,
  getAiUsageLogs,
  getCostProjection,
  getAiUsageSummary,
};
