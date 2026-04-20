import React from "react";
import type { Payment } from "../../types";
import Card from "../ui/Card";
import { Calendar, Landmark, ArrowRight } from "lucide-react";
import InfoRow from "../ui/InfoRow";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { formatDateUTC } from "../../utils/formatted";
import { useNavigate } from "react-router-dom";

interface Props {
  payment: Payment;
}

const PaymentDetails: React.FC<Props> = ({ payment }) => {
  const navigate = useNavigate();

  const onViewPaymnet = (userId: string) => {
    navigate(`/admin/user-payments-details/${userId}`);
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
        <Landmark className="w-5 h-5 text-green-600 dark:text-green-400" />
        Payment Details
      </h3>

      <dl className="space-y-2 text-sm">
        <InfoRow
          label="Payment Status"
          value={
            <Badge
              variant={
                payment.status === "SUCCESS"
                  ? "success"
                  : payment.status === "FAILED"
                    ? "danger"
                    : "warning"
              }
            >
              {payment.status}
            </Badge>
          }
        />

        <InfoRow
          label="Amount"
          value={`${payment.amount} ${payment.currency}`}
        />

        <InfoRow
          label="Payment Method"
          value={payment.paymentMethod || "N/A"}
        />

        <InfoRow label="Email" value={payment.email} />

        <InfoRow label="Order ID" value={payment.razorpayOrderId} />

        <InfoRow label="Payment ID" value={payment.razorpayPaymentId} />

        <InfoRow label="Attempts" value={payment.attempts} />

        <InfoRow
          label="Paid At"
          value={formatDateUTC(payment.paidAt ?? payment.createdAt)}
          icon={<Calendar className="w-4 h-4" />}
        />
      </dl>

      <div className="mt-6 flex justify-end">
        <Button
          variant="primary"
          onClick={() => onViewPaymnet(payment.userId)}
          className="flex items-center gap-2"
        >
          View Payments
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
};

export default PaymentDetails;
