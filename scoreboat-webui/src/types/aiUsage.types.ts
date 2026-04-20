export interface AiUsageLog {
  _id: string;
  userId?: {
    _id: string;
    username: string;
    email: string;
  };
  provider: "groq" | "openai" | "anthropic";
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  requestType: "question" | "flashcard" | "explanation" | "other";
  responseTime?: number;
  status: "success" | "error" | "timeout";
  errorMessage?: string;
  estimatedCost: number;
  createdAt: string;
  updatedAt: string;
}

export interface AiUsageStats {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  totalPromptTokens: number;
  totalCompletionTokens: number;
  totalTokens: number;
  totalCost: number;
  averageResponseTime: number;
}

export interface DailyUsage {
  _id: string;
  requests: number;
  totalTokens: number;
  totalCost: number;
}

export interface ModelBreakdown {
  _id: {
    provider: string;
    model: string;
  };
  requests: number;
  totalTokens: number;
  totalCost: number;
}

export interface RequestTypeBreakdown {
  _id: string;
  requests: number;
  totalTokens: number;
  totalCost: number;
}

export interface TopUser {
  userId: string;
  username?: string;
  email?: string;
  requests: number;
  totalTokens: number;
  totalCost: number;
}

export interface AiUsageStatsResponse {
  overview: AiUsageStats;
  dailyBreakdown: DailyUsage[];
  modelBreakdown: ModelBreakdown[];
  requestTypeBreakdown: RequestTypeBreakdown[];
  topUsers: TopUser[];
  dateRange: {
    startDate: string;
    endDate: string;
  };
}

export interface AiUsageLogsResponse {
  logs: AiUsageLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CostProjection {
  currentMonthCost: number;
  currentMonthRequests: number;
  currentMonthTokens: number;
  avgDailyCost: number;
  avgDailyRequests: number;
  avgDailyTokens: number;
  projectedMonthTotal: number;
  projectedRemainingCost: number;
  daysElapsed: number;
  daysRemaining: number;
  monthStart: string;
  monthEnd: string;
}

export interface AiUsageSummary {
  today: AiUsageStats;
  yesterday: AiUsageStats;
  last7Days: AiUsageStats;
  last30Days: AiUsageStats;
}
