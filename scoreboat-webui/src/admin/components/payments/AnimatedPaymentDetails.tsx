import { motion } from "framer-motion";
import {
  CreditCard,
  Mail,
  Calendar,
  Hash,
  IndianRupee,
  User,
  ShieldCheck,
  Clock,
  Currency,
} from "lucide-react";
import type { FC } from "react";
import InfoRow from "./InfoRow";
import type { PaymentDetails } from "../../types";
import { formatDateUTC } from "../../utils/formatted";

interface Props {
  payment: PaymentDetails;
}

const AnimatedPaymentDetails: FC<Props> = ({ payment }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-md space-y-4">
        <h3 className="text-lg text-gray-900 dark:text-white font-semibold flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-indigo-600" />
          Payment Information
        </h3>

        <InfoRow
          icon={IndianRupee}
          label="Amount"
          value={`₹${payment.amount}`}
        />
        <InfoRow icon={ShieldCheck} label="Status" value={payment.status} />
        <InfoRow
          icon={CreditCard}
          label="Method"
          value={payment.paymentMethod?.toUpperCase() ?? "N/A"}
        />
        <InfoRow
          icon={Currency}
          label="Currency"
          value={payment.currency ?? "N/A"}
        />
        <InfoRow icon={Hash} label="Plan" value={payment.planType} />
        <InfoRow
          icon={Calendar}
          label="Paid At"
          value={formatDateUTC(payment.paidAt)}
        />
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-md space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <User className="w-5 h-5 text-indigo-600" />
          User & Order Info
        </h3>

        <InfoRow
          icon={User}
          label="User"
          value={payment.userId?.username ?? "N/A"}
        />
        <InfoRow icon={Mail} label="Email" value={payment.email} />
        <InfoRow
          icon={Hash}
          label="Order ID"
          value={payment.razorpayOrderId ?? "N/A"}
        />
        <InfoRow
          icon={Hash}
          label="Payment ID"
          value={payment.razorpayPaymentId ?? "N/A"}
        />
        <InfoRow
          icon={Clock}
          label="Created"
          value={formatDateUTC(payment.createdAt)}
        />
        <InfoRow
          icon={Clock}
          label="Updated"
          value={formatDateUTC(payment.updatedAt)}
        />
      </div>
    </motion.div>
  );
};

export default AnimatedPaymentDetails;
