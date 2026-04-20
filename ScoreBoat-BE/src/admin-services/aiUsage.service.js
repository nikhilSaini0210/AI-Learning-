import AiUsage from "../models/AiUsage.js";
import AppError from "../utils/AppError.js";
import logger from "../utils/logger.js";

/**
 * Get AI usage statistics for a date range
 * @param {Date} startDate - Start date for the range
 * @param {Date} endDate - End date for the range
 * @returns {Promise<Object>} Usage statistics
 */
export const getAiUsageStats = async ({ startDate, endDate }) => {
  try {
    const filter = {};

    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Get overall statistics
    const stats = await AiUsage.getStatistics(filter);

    // Get daily breakdown
    const dailyBreakdown = await AiUsage.getDailyBreakdown(
      startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate || new Date()
    );

    // Get model breakdown
    const modelBreakdown = await AiUsage.getModelBreakdown(filter);

    // Get request type breakdown
    const requestTypeStats = await AiUsage.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$requestType",
          requests: { $sum: 1 },
          totalTokens: { $sum: "$totalTokens" },
          totalCost: { $sum: "$estimatedCost" },
        },
      },
      { $sort: { totalCost: -1 } },
    ]);

    // Get top users by token usage
    const topUsers = await AiUsage.aggregate([
      { $match: { ...filter, userId: { $ne: null } } },
      {
        $group: {
          _id: "$userId",
          requests: { $sum: 1 },
          totalTokens: { $sum: "$totalTokens" },
          totalCost: { $sum: "$estimatedCost" },
        },
      },
      { $sort: { totalCost: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $project: {
          userId: "$_id",
          username: { $arrayElemAt: ["$user.username", 0] },
          email: { $arrayElemAt: ["$user.email", 0] },
          requests: 1,
          totalTokens: 1,
          totalCost: 1,
        },
      },
    ]);

    logger.info(`AI usage stats retrieved for ${startDate} to ${endDate}`);

    return {
      overview: stats,
      dailyBreakdown,
      modelBreakdown,
      requestTypeBreakdown: requestTypeStats,
      topUsers,
      dateRange: {
        startDate: startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: endDate || new Date(),
      },
    };
  } catch (error) {
    logger.error("Error fetching AI usage stats:", error);
    throw new AppError("Failed to fetch AI usage statistics", 500, "FETCH_STATS_FAILED");
  }
};

/**
 * Get detailed AI usage logs with pagination
 * @param {Object} params - Query parameters
 * @returns {Promise<Object>} Paginated usage logs
 */
export const getAiUsageLogs = async ({
  startDate,
  endDate,
  userId,
  provider,
  model,
  requestType,
  status,
  page = 1,
  limit = 50,
}) => {
  try {
    const filter = {};

    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    if (userId) filter.userId = userId;
    if (provider) filter.provider = provider;
    if (model) filter.model = model;
    if (requestType) filter.requestType = requestType;
    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const [rawLogs, total] = await Promise.all([
      AiUsage.find(filter)
        .populate("userId", "username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AiUsage.countDocuments(filter),
    ]);

    // When user was deleted, populate returns null — fall back to stored userEmail
    const logs = rawLogs.map((log) => {
      if (!log.userId && log.userEmail) {
        return { ...log, userId: { email: log.userEmail, username: log.userEmail } };
      }
      return log;
    });

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    logger.error("Error fetching AI usage logs:", error);
    throw new AppError("Failed to fetch AI usage logs", 500, "FETCH_LOGS_FAILED");
  }
};

/**
 * Get cost projection for current month
 * @returns {Promise<Object>} Cost projection
 */
export const getCostProjection = async () => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const daysInMonth = monthEnd.getDate();
    const currentDay = now.getDate();

    // Get current month's usage
    const monthStats = await AiUsage.getStatistics({
      createdAt: {
        $gte: monthStart,
        $lte: now,
      },
    });

    // Calculate average daily cost
    const avgDailyCost = monthStats.totalCost / currentDay;

    // Project cost for remaining days
    const remainingDays = daysInMonth - currentDay;
    const projectedRemainingCost = avgDailyCost * remainingDays;

    // Total projected cost for the month
    const projectedMonthTotal = monthStats.totalCost + projectedRemainingCost;

    return {
      currentMonthCost: monthStats.totalCost,
      currentMonthRequests: monthStats.totalRequests,
      currentMonthTokens: monthStats.totalTokens,
      avgDailyCost,
      avgDailyRequests: monthStats.totalRequests / currentDay,
      avgDailyTokens: monthStats.totalTokens / currentDay,
      projectedMonthTotal,
      projectedRemainingCost,
      daysElapsed: currentDay,
      daysRemaining: remainingDays,
      monthStart,
      monthEnd,
    };
  } catch (error) {
    logger.error("Error calculating cost projection:", error);
    throw new AppError("Failed to calculate cost projection", 500, "PROJECTION_FAILED");
  }
};

/**
 * Get AI usage summary for dashboard
 * @returns {Promise<Object>} Summary data
 */
export const getAiUsageSummary = async () => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const last7Days = new Date(today);
    last7Days.setDate(last7Days.getDate() - 7);
    const last30Days = new Date(today);
    last30Days.setDate(last30Days.getDate() - 30);

    const [todayStats, yesterdayStats, last7DaysStats, last30DaysStats] = await Promise.all([
      AiUsage.getStatistics({ createdAt: { $gte: today } }),
      AiUsage.getStatistics({ createdAt: { $gte: yesterday, $lt: today } }),
      AiUsage.getStatistics({ createdAt: { $gte: last7Days } }),
      AiUsage.getStatistics({ createdAt: { $gte: last30Days } }),
    ]);

    return {
      today: todayStats,
      yesterday: yesterdayStats,
      last7Days: last7DaysStats,
      last30Days: last30DaysStats,
    };
  } catch (error) {
    logger.error("Error fetching AI usage summary:", error);
    throw new AppError("Failed to fetch AI usage summary", 500, "SUMMARY_FAILED");
  }
};

export default {
  getAiUsageStats,
  getAiUsageLogs,
  getCostProjection,
  getAiUsageSummary,
};
