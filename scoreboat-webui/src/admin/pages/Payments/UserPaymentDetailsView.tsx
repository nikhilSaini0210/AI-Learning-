import { useEffect, type FC } from "react";
import { useParams } from "react-router-dom";
import { useAdmin } from "../../hooks/useAdmin";
import BackButton from "../../components/ui/BackButton";
import { IndianRupee, Wallet } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import { motion } from "framer-motion";
import { getGradient } from "../../utils/sbs";
import PaymentsStats from "../../components/payments/PaymentsStats";
import PaymentHistory from "../../components/payments/PaymentHistory";

const UserPaymentDetailsView: FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const { getUserPaymentHistory, loading, userPayments } = useAdmin();

  useEffect(() => {
    if (userId) {
      getUserPaymentHistory(userId);
    }
  }, [getUserPaymentHistory, userId]);

  const payments = userPayments?.payments ?? [];
  const stats = userPayments?.stats ?? [];

  const totalTransactions = stats.reduce((acc, s) => acc + s.count, 0);
  const totalRevenue = stats.reduce((acc, s) => acc + s.totalAmount, 0);

  return (
    <div className="max-w-8xl mx-auto">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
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
          className={`bg-linear-to-br ${getGradient("payment")} rounded-3xl shadow-2xl overflow-hidden mb-8 relative`}
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

          <div className="relative px-8 py-10">
            <div className="mb-6">
              <BackButton title="Back" />
            </div>
            <div className="flex items-center gap-4 mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg"
              >
                <Wallet className="w-8 h-8 text-white" />
              </motion.div>

              <div className="flex-1">
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl font-bold text-white mb-1 tracking-tight"
                >
                  Payment History
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-blue-100 text-lg flex items-center gap-2"
                >
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  {payments[0]?.userId?.username ?? "User"}
                </motion.p>
              </div>
            </div>

            {stats.length > 0 && (
              <PaymentsStats
                totalRevenue={totalRevenue}
                totalTransactions={totalTransactions}
                stats={stats}
              />
            )}
          </div>
        </motion.div>
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader size="md" text="Loading payment history..." />
            </div>
          ) : (
            <div className="p-8">
              {payments.length > 0 ? (
                <PaymentHistory payments={payments} />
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
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default UserPaymentDetailsView;
