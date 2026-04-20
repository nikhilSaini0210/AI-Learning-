import React from "react";
import {
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  IndianRupee,
  TrendingUp,
} from "lucide-react";
import type { OverView } from "../../types";
import SectionHeader from "./SectionHeader";
import StatCard from "./StatCard";
import { motion } from "framer-motion";

interface PaymentsSectionProps {
  data: OverView;
}

const PaymentsSection: React.FC<PaymentsSectionProps> = ({ data }) => {
  const revenueGrowth = Number(data.monthlyTrend.revenue.growthPercent);
  const successGrowth = Number(data.monthlyTrend.successPayments.growthPercent);
  const successRate =
    data.totalPayments > 0
      ? ((data.successPayments / data.totalPayments) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Payment Analytics"
        subtitle="Revenue and transaction statistics"
        icon={CreditCard}
        iconColor="text-green-600 dark:text-green-400"
        accentColor="bg-green-600"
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
          title="Total Revenue"
          value={`₹${data.totalRevenue.toLocaleString()}`}
          icon={IndianRupee}
          trend={{
            value: revenueGrowth,
            isPositive: revenueGrowth >= 0,
          }}
          subtitle={`₹${data.monthlyTrend.revenue.thisMonth} this month`}
          iconColor="text-green-600 dark:text-green-400"
          gradientFrom="from-green-500"
          gradientTo="to-green-600"
          delay={0}
        />

        <StatCard
          title="Total Payments"
          value={data.totalPayments}
          icon={CreditCard}
          subtitle={`${data.successPayments} successful`}
          iconColor="text-blue-600 dark:text-blue-400"
          gradientFrom="from-blue-500"
          gradientTo="to-blue-600"
          delay={0.1}
        />

        <StatCard
          title="Success Rate"
          value={`${successRate}%`}
          icon={TrendingUp}
          trend={{
            value: successGrowth,
            isPositive: successGrowth >= 0,
          }}
          subtitle={`${data.successPayments} of ${data.totalPayments}`}
          iconColor="text-emerald-600 dark:text-emerald-400"
          gradientFrom="from-emerald-500"
          gradientTo="to-emerald-600"
          delay={0.2}
        />

        <StatCard
          title="Pending Payments"
          value={data.pendingPayments}
          icon={Clock}
          subtitle="Awaiting confirmation"
          iconColor="text-yellow-600 dark:text-yellow-400"
          gradientFrom="from-yellow-500"
          gradientTo="to-yellow-600"
          delay={0.3}
        />
      </motion.div>

      {/* Detailed Payment Stats */}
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
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Success
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {data.successPayments}
              </p>
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            {data.monthlyTrend.successPayments.thisMonth} this month
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/20">
              <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Failed</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {data.failedPayments}
              </p>
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            {data.monthlyTrend.failedPayments.thisMonth} this month
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-orange-100 dark:bg-orange-900/20">
              <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Cancelled
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {data.cancelledPayments}
              </p>
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            {data.monthlyTrend.cancelledPayments.thisMonth} this month
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentsSection;
