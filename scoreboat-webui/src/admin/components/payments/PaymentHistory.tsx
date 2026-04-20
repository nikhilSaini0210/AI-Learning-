import React from "react";
import { motion } from "framer-motion";
import type { PaymentDetails } from "../../types";
import { CheckCircle, Clock, Hash, IndianRupee, XCircle } from "lucide-react";
import { formatDateUTC } from "../../utils/formatted";
import Badge from "../ui/Badge";
import { useNavigate } from "react-router-dom";

interface Props {
  payments: PaymentDetails[];
}

const PaymentHistory: React.FC<Props> = ({ payments }) => {
  const navigate = useNavigate();
  const onView = (id: string) => {
    navigate(`/admin/payment-details/${id}`);
  };

  return (
    <>
      <motion.h2
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3"
      >
        <div className="w-1 h-8 bg-linear-to-b from-blue-600 to-indigo-600 rounded-full" />
        Transaction History
      </motion.h2>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 },
          },
        }}
        className="space-y-3"
      >
        {payments.map((p) => (
          <motion.div
            key={p._id}
            variants={{
              hidden: { opacity: 0, x: -20 },
              visible: { opacity: 1, x: 0 },
            }}
            onClick={() => onView(p._id)}
            whileHover={{ scale: 1.01, x: 4 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="group relative bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-lg transition-all duration-300"
          >
            <div
              className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl transition-all duration-300 ${
                p.status === "SUCCESS"
                  ? "bg-linear-to-b from-green-400 to-green-600"
                  : p.status === "FAILED"
                    ? "bg-linear-to-b from-red-400 to-red-600"
                    : "bg-linear-to-b from-yellow-400 to-yellow-600"
              }`}
            />

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pl-4">
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <span className="font-mono text-sm font-medium text-gray-700 dark:text-gray-300">
                    {p.razorpayOrderId}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <Clock className="w-4 h-4" />
                  <span>{formatDateUTC(p.paidAt ?? p.createdAt)}</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Badge
                    variant="secondary"
                    className="text-xs font-semibold px-3 py-1"
                  >
                    {p.planType}
                  </Badge>
                  <Badge
                    variant="default"
                    className="text-xs font-semibold px-3 py-1"
                  >
                    {p.paymentMethod?.toUpperCase() ?? "N/A"}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-6 lg:gap-8">
                <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-5 py-3 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                  <IndianRupee className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    {p.amount}
                  </span>
                </div>
                <Badge
                  variant={
                    p.status === "SUCCESS"
                      ? "success"
                      : p.status === "FAILED"
                        ? "danger"
                        : "warning"
                  }
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold shadow-sm"
                >
                  {p.status === "SUCCESS" ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : p.status === "FAILED" ? (
                    <XCircle className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                  {p.status}
                </Badge>
              </div>
            </div>
            <div className="absolute inset-0 bg-linear-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl pointer-events-none" />
          </motion.div>
        ))}
      </motion.div>
    </>
  );
};

export default PaymentHistory;
