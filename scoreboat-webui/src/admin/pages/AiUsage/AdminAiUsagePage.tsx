import { useEffect, useState, type FC } from "react";
import {
  Activity,
  TrendingUp,
  DollarSign,
  Zap,
  Calendar,
  BarChart3,
} from "lucide-react";
import { motion } from "framer-motion";
import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import EmptyState from "../../components/ui/EmptyState";
import DateRangePicker from "../../components/dashboard/DateRangePicker";
import { getLast30DaysRange } from "../../utils/dateUtils";
import aiUsageService from "../../services/aiUsageService";
import type {
  AiUsageStatsResponse,
  CostProjection,
  AiUsageSummary,
} from "../../../types/aiUsage.types";
import { toast } from "react-hot-toast";

const AdminAiUsagePage: FC = () => {
  const { startDate: sd, endDate: ed } = getLast30DaysRange();
  const [startDate, setStartDate] = useState(sd);
  const [endDate, setEndDate] = useState(ed);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AiUsageStatsResponse | null>(null);
  const [projection, setProjection] = useState<CostProjection | null>(null);
  const [summary, setSummary] = useState<AiUsageSummary | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, projectionRes, summaryRes] = await Promise.all([
        aiUsageService.getAiUsageStats(startDate, endDate),
        aiUsageService.getCostProjection(),
        aiUsageService.getAiUsageSummary(),
      ]);

      setStats(statsRes.data);
      setProjection(projectionRes.data);
      setSummary(summaryRes.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch AI usage data");
      console.error("Error fetching AI usage data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader size="lg" text="Loading AI usage data..." />
      </div>
    );
  }

  if (!stats || !projection || !summary) {
    return (
      <EmptyState
        icon={Activity}
        title="No Data Available"
        description="AI usage data is not available at the moment."
      />
    );
  }

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-linear-to-br from-purple-600 to-indigo-700 shadow-lg">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-1">
                AI Token Usage Analytics
              </h1>
              <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Monitor AI costs and usage patterns
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Date Range Picker */}
      <div className="mb-8">
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </div>

      {/* Cost Projection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30">
                  <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  This Month
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(projection.currentMonthCost)}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Current month spend
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Projected
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(projection.projectedMonthTotal)}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Month-end estimate
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                  <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Daily Avg
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(projection.avgDailyCost)}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Average daily cost
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                  <Zap className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Total Requests
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatNumber(projection.currentMonthRequests)}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                API calls this month
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Overview Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="mb-8"
      >
        <Card title="Selected Period Overview" subtitle={`${startDate} - ${endDate}`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Cost</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(stats.overview.totalCost)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Tokens</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatNumber(stats.overview.totalTokens)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Requests</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatNumber(stats.overview.totalRequests)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Success Rate</p>
              <p className="text-xl font-semibold text-green-600 dark:text-green-400">
                {stats.overview.totalRequests > 0
                  ? ((stats.overview.successfulRequests / stats.overview.totalRequests) * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Avg Response Time</p>
              <p className="text-xl font-semibold text-blue-600 dark:text-blue-400">
                {stats.overview.averageResponseTime?.toFixed(0) || 0}ms
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Failed Requests</p>
              <p className="text-xl font-semibold text-red-600 dark:text-red-400">
                {formatNumber(stats.overview.failedRequests)}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Model Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="mb-8"
      >
        <Card title="Model Usage Breakdown" subtitle="Cost and usage by AI model">
          <div className="p-6">
            {stats.modelBreakdown.length > 0 ? (
              <div className="space-y-4">
                {stats.modelBreakdown.map((model, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {model._id.model}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {model._id.provider}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 dark:text-white">
                          {formatCurrency(model.totalCost)}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {formatNumber(model.requests)} requests
                        </p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {formatNumber(model.totalTokens)} tokens
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400">No model data available</p>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Request Type Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="mb-8"
      >
        <Card title="Request Type Distribution" subtitle="Usage by request type">
          <div className="p-6">
            {stats.requestTypeBreakdown.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.requestTypeBreakdown.map((type, idx) => (
                  <div key={idx} className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 capitalize">
                      {type._id}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatNumber(type.requests)}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {formatCurrency(type.totalCost)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400">No request type data available</p>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Top Users */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <Card title="Top Users by Cost" subtitle="Highest API usage by users">
          <div className="p-6">
            {stats.topUsers.length > 0 ? (
              <div className="space-y-3">
                {stats.topUsers.map((user, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {user.username || "Unknown User"}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {user.email || "—"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {formatCurrency(user.totalCost)}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {formatNumber(user.requests)} requests • {formatNumber(user.totalTokens)} tokens
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400">No user data available</p>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default AdminAiUsagePage;
