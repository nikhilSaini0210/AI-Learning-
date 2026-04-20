import { useEffect, type FC } from "react";
import { useParams } from "react-router-dom";
import { useAdmin } from "../../hooks/useAdmin";
import BackButton from "../../components/ui/BackButton";
import { Check, Landmark, TicketCheck, TriangleAlert } from "lucide-react";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import AnimatedPaymentDetails from "../../components/payments/AnimatedPaymentDetails";
import { getGradient } from "../../utils/sbs";

const PaymentDetailsView: FC = () => {
  const { paymentId } = useParams<{ paymentId: string }>();
  const { getPaymentDetails, loading, paymentDetail } = useAdmin();

  useEffect(() => {
    if (paymentId) {
      getPaymentDetails(paymentId);
    }
  }, [paymentId, getPaymentDetails]);

  return (
    <div className="max-w-8xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
        <div className={`bg-linear-to-r ${getGradient("green")} px-6 py-6 text-white`}>
          <div className="flex items-center justify-between mb-4">
            <BackButton title="Back" />
          </div>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <Landmark className="w-6 h-6" />
            </div>

            <div>
              <h2 className="text-2xl font-bold">Payment Details</h2>
              <p className="text-blue-100 text-sm">
                {paymentDetail?.razorpayOrderId ?? "N/A"}
              </p>
            </div>
          </div>

          {paymentDetail && (
            <div className="flex gap-2 mt-4 flex-wrap">
              <Badge
                variant={
                  paymentDetail.status === "SUCCESS"
                    ? "success"
                    : paymentDetail.status === "FAILED"
                      ? "danger"
                      : "warning"
                }
                size="sm"
                className="px-3 py-1.5"
              >
                {paymentDetail.status === "SUCCESS" ? (
                  <Check className="w-3 h-3 mr-1" />
                ) : paymentDetail.status === "FAILED" ? (
                  <TriangleAlert className="w-3 h-3 mr-1" />
                ) : (
                  <TicketCheck className="w-3 h-3 mr-1" />
                )}
                {paymentDetail.status}
              </Badge>

              {paymentDetail.paymentMethod && (
                <Badge variant="default" size="sm" className="px-3 py-1.5">
                  {paymentDetail.paymentMethod.toUpperCase()}
                </Badge>
              )}

              <Badge variant="secondary" size="sm" className="px-3 py-1.5">
                {paymentDetail.planType}
              </Badge>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
            <Loader size="md" text="Loading payment details..." />
          </div>
        ) : (
          <div className="p-6">
            <div>
              {paymentDetail ? (
               <AnimatedPaymentDetails payment={paymentDetail} />
              ) : (
                <EmptyState
                  icon={Landmark}
                  iconColor="text-green-600 dark:text-green-400"
                  title="No Payment Found"
                  description="Payment record is not available."
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentDetailsView;
