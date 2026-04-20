import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAdmin } from "../../hooks/useAdmin";
import BackButton from "../../components/ui/BackButton";
import {
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  User,
  Mail,
  IndianRupee,
  BarChart3,
  Zap,
  XCircle,
  TicketCheck,
} from "lucide-react";
import Badge from "../../components/ui/Badge";
import Loader from "../../components/ui/Loader";
import { motion } from "framer-motion";
import type { Payment } from "../../types";
import ProgressRing from "../../components/ui/ProgressRing";
import EmptyState from "../../components/ui/EmptyState";

const SubscritpionDetailsView: React.FC = () => {
  const { subId } = useParams<{ subId: string }>();
  const { getSubscriptionDetails, loading, subDetails } = useAdmin();

  useEffect(() => {
    if (subId) {
      getSubscriptionDetails(subId);
    }
  }, [subId, getSubscriptionDetails]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader size="lg" text="Loading subscription details..." />
      </div>
    );
  }

  if (!subDetails) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Subscription Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            The subscription you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  const { subscription, health } = subDetails;
  const payment = subscription.paymentId as Payment;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString("en-IN");

  const getStatusColor = () => {
    if (health.isExpired) return "from-red-500 to-rose-600";
    if (health.isExpiringSoon) return "from-orange-500 to-amber-600";
    return "from-green-500 to-emerald-600";
  };

  const getHealthIcon = () => {
    if (health.isExpired) return <XCircle className="w-6 h-6 text-red-500" />;
    if (health.isExpiringSoon)
      return <AlertCircle className="w-6 h-6 text-orange-500" />;
    return <CheckCircle className="w-6 h-6 text-green-800" />;
  };

  return (
    <div className="max-w-8xl mx-auto">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className={`bg-linear-to-br ${getStatusColor()} rounded-3xl shadow-2xl overflow-hidden mb-8 relative`}
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />

          <div className="relative px-8 py-10">
            <div className="mb-6">
              <BackButton title="Back" />
            </div>
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
              <div className="flex items-center gap-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                  className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg"
                >
                  <TicketCheck className="w-8 h-8 text-white" />
                </motion.div>

                <div>
                  <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-4xl font-bold text-white mb-1 tracking-tight"
                  >
                    Subscription Details
                  </motion.h1>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center gap-2 text-white/90"
                  >
                    <User className="w-4 h-4" />
                    <span className="font-medium">
                      {subscription.userId.username}
                    </span>
                    <span className="text-white/60">•</span>
                    <Mail className="w-4 h-4" />
                    <span>{subscription.userId.email}</span>
                  </motion.div>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-3 bg-white/20 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/30"
              >
                {getHealthIcon()}
                <div>
                  <p className="text-white/80 text-sm font-medium">Status</p>
                  <p className="text-white text-lg font-bold">
                    {health.isExpired
                      ? "Expired"
                      : health.isExpiringSoon
                        ? "Expiring Soon"
                        : "Active"}
                  </p>
                </div>
              </motion.div>
            </div>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.1, delayChildren: 0.6 },
                },
              }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-white/80" />
                  <span className="text-white/70 text-sm font-medium">
                    Plan Type
                  </span>
                </div>
                <p className="text-3xl font-bold text-white">
                  {subscription.planType}
                </p>
              </motion.div>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-white/80" />
                  <span className="text-white/70 text-sm font-medium">
                    Days Remaining
                  </span>
                </div>
                <p className="text-3xl font-bold text-white">
                  {health.daysRemaining}
                </p>
              </motion.div>
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20"
              >
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-white/80" />
                  <span className="text-white/70 text-sm font-medium">
                    Total Exams
                  </span>
                </div>
                <p className="text-3xl font-bold text-white">
                  {subscription.totalExams}
                </p>
              </motion.div>
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20"
              >
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-white/80" />
                  <span className="text-white/70 text-sm font-medium">
                    Exams Left
                  </span>
                </div>
                <p className="text-3xl font-bold text-white">
                  {subscription.examsRemaining}
                </p>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="lg:col-span-2 space-y-6"
          >
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-linear-to-b from-blue-600 to-indigo-600 rounded-full" />
                Usage Statistics
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1 }}
                  className="relative"
                >
                  <div className="flex flex-col items-center">
                    <div className="relative">
                      <ProgressRing
                        percentage={parseFloat(health.usagePercentage)}
                        color="#3b82f6"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">
                          {health.usagePercentage}%
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Overall
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 text-center">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Total Usage
                      </p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {subscription.examsUsed} / {subscription.totalExams}
                      </p>
                    </div>
                  </div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.1 }}
                  className="relative"
                >
                  <div className="flex flex-col items-center">
                    <div className="relative">
                      <ProgressRing
                        percentage={parseFloat(health.monthlyUsagePercentage)}
                        color="#10b981"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">
                          {health.monthlyUsagePercentage}%
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Monthly
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 text-center">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        This Month
                      </p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {subscription.examsUsedPerMonth} /{" "}
                        {subscription.examsPerMonth}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
              <div className="mt-8 space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Overall Progress
                    </span>
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                      {subscription.examsRemaining} remaining
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${health.usagePercentage}%`,
                      }}
                      transition={{ duration: 1.5, delay: 1.2 }}
                      className="h-full bg-linear-to-r from-blue-500 to-blue-600 rounded-full"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Monthly Progress
                    </span>
                    <span className="text-sm font-bold text-green-600 dark:text-green-400">
                      {subscription.examsRemainingPerMonth} remaining
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${health.monthlyUsagePercentage}%`,
                      }}
                      transition={{ duration: 1.5, delay: 1.3 }}
                      className="h-full bg-linear-to-r from-green-500 to-green-600 rounded-full"
                    />
                  </div>
                </div>
              </div>
            </div>

            {payment ? (
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
                  <div className="w-1 h-8 bg-linear-to-b from-green-600 to-emerald-600 rounded-full" />
                  Payment Information
                </h2>

                <div className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.4 }}
                    className="bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                          Transaction ID
                        </p>
                        <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                          {payment.razorpayPaymentId}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                          Order ID
                        </p>
                        <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                          {payment.razorpayOrderId}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                          Amount Paid
                        </p>
                        <div className="flex items-center gap-1">
                          <IndianRupee className="w-4 h-4 text-green-600 dark:text-green-400" />
                          <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {payment.amount}
                          </p>
                          <span className="text-sm text-gray-500 ml-1">
                            {payment.currency}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                          Payment Method
                        </p>
                        <Badge variant="default" className="mt-1">
                          {payment.paymentMethod.toUpperCase()}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                          Payment Date
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {payment.paidAt
                            ? formatDateTime(payment.paidAt)
                            : "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                          Status
                        </p>
                        <Badge
                          variant={
                            payment.status === "SUCCESS" ? "success" : "danger"
                          }
                          className="mt-1"
                        >
                          {payment.status}
                        </Badge>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            ) : (
              <div className="py-16">
                <EmptyState
                  icon={IndianRupee}
                  iconColor="text-blue-600 dark:text-blue-400"
                  title="No Payment History"
                  description="This user hasn't made any payments yet. Transactions will appear here once they start."
                />
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.9 }}
            className="space-y-6"
          >
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                Subscription Details
              </h3>

              <div className="space-y-4">
                <div className="pb-4 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Start Date
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatDate(subscription.startDate)}
                  </p>
                </div>

                <div className="pb-4 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Expiry Date
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatDate(subscription.expiryDate)}
                  </p>
                </div>

                <div className="pb-4 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Current Period
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {subscription.currentMonth}/{subscription.currentYear}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Subscription ID
                  </p>
                  <p className="font-mono text-xs text-gray-900 dark:text-white break-all">
                    {subscription._id}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-600" />
                Exam Formats
              </h3>

              <div className="flex flex-wrap gap-2">
                {subscription.questionFormats.map((format, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.5 + idx * 0.1 }}
                  >
                    <Badge variant="secondary" className="px-3 py-2">
                      Format {format}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-orange-600" />
                Activity
              </h3>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Created
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDateTime(subscription.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Last Updated
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDateTime(subscription.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default SubscritpionDetailsView;
