import React from "react";
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  Crown,
} from "lucide-react";
import type { OverView } from "../../types";
import SectionHeader from "./SectionHeader";
import StatCard from "./StatCard";
import { motion } from "framer-motion";

interface SubscriptionsSectionProps {
  data: OverView;
}

const SubscriptionsSection: React.FC<SubscriptionsSectionProps> = ({
  data,
}) => {
  const subscriptionGrowth = Number(
    data.monthlyTrend.newSubscriptions.growthPercent,
  );
  const activeGrowth = Number(
    data.monthlyTrend.activeSubscriptions.growthPercent,
  );
  const activeRate =
    data.totalSubscriptions > 0
      ? ((data.activeSubscriptions / data.totalSubscriptions) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Subscription Management"
        subtitle="Active plans and subscription analytics"
        icon={FileText}
        iconColor="text-purple-600 dark:text-purple-400"
        accentColor="bg-purple-600"
      />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 },
          },
        }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatCard
          title="Total Subscriptions"
          value={data.totalSubscriptions}
          icon={FileText}
          trend={{
            value: subscriptionGrowth,
            isPositive: subscriptionGrowth >= 0,
          }}
          subtitle={`${data.monthlyTrend.newSubscriptions.thisMonth} this month`}
          iconColor="text-purple-600 dark:text-purple-400"
          gradientFrom="from-purple-500"
          gradientTo="to-purple-600"
          delay={0}
        />

        <StatCard
          title="Active Subscriptions"
          value={data.activeSubscriptions}
          icon={CheckCircle}
          trend={{
            value: activeGrowth,
            isPositive: activeGrowth >= 0,
          }}
          subtitle={`${activeRate}% of total`}
          iconColor="text-green-600 dark:text-green-400"
          gradientFrom="from-green-500"
          gradientTo="to-green-600"
          delay={0.1}
        />

        <StatCard
          title="Pro Plans"
          value={data.proSubscriptions}
          icon={Crown}
          subtitle={`${data.monthlyTrend.proPlans.thisMonth} this month`}
          iconColor="text-yellow-600 dark:text-yellow-400"
          gradientFrom="from-yellow-500"
          gradientTo="to-yellow-600"
          delay={0.2}
        />

        <StatCard
          title="Try Plans"
          value={data.trySubscriptions}
          icon={Zap}
          subtitle={`${data.monthlyTrend.tryPlans.thisMonth} this month`}
          iconColor="text-blue-600 dark:text-blue-400"
          gradientFrom="from-blue-500"
          gradientTo="to-blue-600"
          delay={0.3}
        />
      </motion.div>

      {/* Subscription Status Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-green-100 dark:bg-green-900/20">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {data.activeSubscriptions}
              </p>
            </div>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${(data.activeSubscriptions / data.totalSubscriptions) * 100}%`,
              }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full bg-linear-to-r from-green-500 to-green-600"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-orange-100 dark:bg-orange-900/20">
              <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Inactive
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {data.inActiveSubscriptions}
              </p>
            </div>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${(data.inActiveSubscriptions / data.totalSubscriptions) * 100}%`,
              }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full bg-linear-to-r from-orange-500 to-orange-600"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/20">
              <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Expired
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {data.expiredSubscriptions}
              </p>
            </div>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${(data.expiredSubscriptions / data.totalSubscriptions) * 100}%`,
              }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full bg-linear-to-r from-red-500 to-red-600"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SubscriptionsSection;
