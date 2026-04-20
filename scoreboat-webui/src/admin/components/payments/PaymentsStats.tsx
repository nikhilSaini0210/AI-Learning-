import React from "react";
import { motion } from "framer-motion";
import {
  CheckCircle,
  Clock,
  IndianRupee,
  TrendingUp,
  XCircle,
} from "lucide-react";
import type { PaymentStats } from "../../types";
import Badge from "../ui/Badge";

interface Props {
  totalTransactions: number;
  totalRevenue: number;
  stats: PaymentStats[];
}

const PaymentsStats: React.FC<Props> = ({
  totalTransactions,
  totalRevenue,
  stats,
}) => {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: { staggerChildren: 0.1, delayChildren: 0.5 },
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
        <div className="flex items-center justify-between mb-3">
          <span className="text-blue-100 text-sm font-medium">
            Total Transactions
          </span>
          <TrendingUp className="w-5 h-5 text-blue-200" />
        </div>
        <p className="text-3xl font-bold text-white">{totalTransactions}</p>
      </motion.div>
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { opacity: 1, y: 0 },
        }}
        className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-blue-100 text-sm font-medium">
            Total Revenue
          </span>
          <IndianRupee className="w-5 h-5 text-blue-200" />
        </div>
        <p className="text-3xl font-bold text-white">
          ₹{totalRevenue.toLocaleString("en-IN")}
        </p>
      </motion.div>
      {stats.map((s) => (
        <motion.div
          key={s._id}
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 },
          }}
          className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20"
        >
          <div className="flex items-center justify-between mb-3">
            <Badge
              variant={
                s._id === "SUCCESS"
                  ? "success"
                  : s._id === "FAILED"
                    ? "danger"
                    : "warning"
              }
              size="sm"
              className="px-2.5 py-1"
            >
              {s._id}
            </Badge>
            {s._id === "SUCCESS" ? (
              <CheckCircle className="w-5 h-5 text-green-300" />
            ) : s._id === "FAILED" ? (
              <XCircle className="w-5 h-5 text-red-300" />
            ) : (
              <Clock className="w-5 h-5 text-yellow-300" />
            )}
          </div>
          <div className="space-y-1">
            <p className="text-white text-lg font-semibold">
              {s.count} payments
            </p>
            <p className="text-blue-100 text-sm">
              ₹{s.totalAmount.toLocaleString("en-IN")}
            </p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default PaymentsStats;
