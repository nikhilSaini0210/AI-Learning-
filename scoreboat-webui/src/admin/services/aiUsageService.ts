import { axiosInstance } from "../../utils/axios.config";
import type {
  AiUsageStatsResponse,
  AiUsageLogsResponse,
  CostProjection,
  AiUsageSummary,
} from "../../types/aiUsage.types";

/**
 * Get AI usage statistics for a date range
 */
export const getAiUsageStats = async (
  startDate?: string,
  endDate?: string
): Promise<{ success: boolean; data: AiUsageStatsResponse }> => {
  const params = new URLSearchParams();
  if (startDate) params.append("startDate", startDate);
  if (endDate) params.append("endDate", endDate);

  const response = await axiosInstance.get(`/admin/ai-usage/stats?${params.toString()}`);
  return response.data;
};

/**
 * Get paginated AI usage logs
 */
export const getAiUsageLogs = async (params: {
  startDate?: string;
  endDate?: string;
  userId?: string;
  provider?: string;
  model?: string;
  requestType?: string;
  status?: string;
  page?: number;
  limit?: number;
}): Promise<{ success: boolean; data: AiUsageLogsResponse["logs"]; pagination: AiUsageLogsResponse["pagination"] }> => {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      queryParams.append(key, String(value));
    }
  });

  const response = await axiosInstance.get(`/admin/ai-usage/logs?${queryParams.toString()}`);
  return response.data;
};

/**
 * Get cost projection for current month
 */
export const getCostProjection = async (): Promise<{ success: boolean; data: CostProjection }> => {
  const response = await axiosInstance.get("/admin/ai-usage/projection");
  return response.data;
};

/**
 * Get AI usage summary
 */
export const getAiUsageSummary = async (): Promise<{ success: boolean; data: AiUsageSummary }> => {
  const response = await axiosInstance.get("/admin/ai-usage/summary");
  return response.data;
};

export default {
  getAiUsageStats,
  getAiUsageLogs,
  getCostProjection,
  getAiUsageSummary,
};
