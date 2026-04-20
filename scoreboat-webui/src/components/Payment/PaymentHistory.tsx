import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, Clock, Ban } from "lucide-react";
import type { Payment, PaymentStatus } from "../../types/payment.types";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1 },
};

interface Props {
  payments: Payment[];
  filter: PaymentStatus | "ALL";
  onsetFilter: (filter: PaymentStatus) => void;
}

const PaymentHistory: React.FC<Props> = ({ payments, filter, onsetFilter }) => {
  const getStatusIcon = (status: PaymentStatus) => {
    switch (status) {
      case "SUCCESS":
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case "FAILED":
        return <XCircle className="w-5 h-5 text-red-400" />;
      case "PENDING":
        return <Clock className="w-5 h-5 text-yellow-400 animate-pulse" />;
      case "CANCELLED":
        return <Ban className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusPill = (status: PaymentStatus) => {
    const map = {
      SUCCESS: "from-green-500 to-emerald-500",
      FAILED: "from-red-500 to-rose-500",
      PENDING: "from-yellow-400 to-orange-400",
      CANCELLED: "from-gray-500 to-gray-600",
    };

    return `bg-linear-to-r ${map[status]} text-white`;
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="mb-8 flex gap-3 flex-wrap">
        {["ALL", "SUCCESS", "FAILED", "PENDING", "CANCELLED"].map((status) => (
          <motion.button
            key={status}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onsetFilter(status as PaymentStatus)}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
              filter === status
                ? "bg-linear-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                : "bg-white/70 dark:bg-gray-800/70 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {status}
          </motion.button>
        ))}
      </div>
      {payments.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 bg-white/70 dark:bg-gray-900/70 
          backdrop-blur-xl rounded-2xl border border-white/30 dark:border-gray-700/50"
        >
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            No payments found
          </p>
        </motion.div>
      ) : (
        <AnimatePresence>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-5"
          >
            {payments.map((payment) => (
              <motion.div
                key={payment._id}
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -4 }}
                className="relative bg-white/80 dark:bg-gray-900/80 
                  backdrop-blur-xl rounded-2xl shadow-xl p-6 
                  border border-white/30 dark:border-gray-700/50 
                  overflow-hidden"
              >
                <div className="absolute top-0 left-0 h-1 w-full bg-linear-to-r from-blue-500 via-purple-500 to-pink-500" />

                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {getStatusIcon(payment.status)}
                      <span
                        className={`px-4 py-1.5 rounded-full text-sm font-bold ${getStatusPill(
                          payment.status
                        )}`}
                      >
                        {payment.status}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                      {payment.planType} Plan
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
                      <p>Amount: ₹{payment.amount}</p>
                      <p>Order ID: {payment.razorpayOrderId}</p>
                      {payment.razorpayPaymentId && (
                        <p>Payment ID: {payment.razorpayPaymentId}</p>
                      )}
                      {payment.paymentMethod && (
                        <p className="capitalize">
                          Method: {payment.paymentMethod}
                        </p>
                      )}
                      <p>
                        Date: {new Date(payment.createdAt).toLocaleString()}
                      </p>
                      {payment.attempts > 0 && (
                        <p>Attempts: {payment.attempts}</p>
                      )}
                    </div>

                    {payment.failureReason && (
                      <p className="mt-3 text-red-500 font-medium">
                        Reason: {payment.failureReason}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

export default PaymentHistory;
