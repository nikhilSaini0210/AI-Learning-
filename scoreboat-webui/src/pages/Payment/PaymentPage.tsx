import React, { useCallback, useMemo } from "react";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import {
  getFormatPricingPlans,
  type PlanType,
  type PricingPlan,
} from "../../types/payment.types";
import { usePayment } from "../../hooks/usePayment";
import PaymentCard from "../../components/Payment/PaymentCard";
import PaymentStatusModal from "../../components/Payment/PaymentStatusModal";
import { useAuth } from "../../hooks/useAuth";
import BackButton from "../../components/ui/BackButton";
import { usePublic } from "../../hooks/usePublic";
import Alert from "../../components/ui/Alert";
import CouponCard from "../../components/Payment/CouponCard";
import { useCoupon } from "../../hooks/useCoupon";

const PaymentPage: React.FC = () => {
  const { userInfo } = useAuth();
  const { publicPlans } = usePublic();
  const navigate = useNavigate();
  const { planType } = useParams<{ planType: PlanType }>();
  const user = userInfo?.user;

  const { initiatePayment, paymentStatus, loading, error, success } =
    usePayment({
      planType: planType as PlanType,
      userEmail: user?.email ?? "",
      userName: user?.username ?? "",
      userPhone: user?.mobile ?? "",
      userCountryCode: user?.mobileCountryCode ?? "+91",
    });

  const goToPlans = () => {
    navigate(-1);
  };

  const pricingPlans: PricingPlan[] = useMemo(() => {
    if (!publicPlans?.length) return [];

    const order = ["FREE", "TRY", "PRO"];

    return publicPlans
      .slice()
      .sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code))
      .map(getFormatPricingPlans);
  }, [publicPlans]);

  const plan = pricingPlans?.find((p) => p.planType === planType);

  const coupon = useCoupon(plan?._id ?? "", plan?.originalPrice ?? 0);

  const handlePayment = useCallback(async () => {
    if (planType) {
      await initiatePayment(coupon.couponCode);
    }
  }, [coupon, initiatePayment, planType]);

  if (!planType || !publicPlans?.some((p) => p.code === planType)) {
    return <Navigate to="/upgrade" replace />;
  }

  return (
    <>
      <div className="min-h-screen px-4 sm:px-6 lg:px-8">
        <BackButton onClick={goToPlans} title="Back to Plans" />

        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-12">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
              Complete Your Purchase
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-300">
              Secure payment powered by Razorpay
            </p>
          </div>

          {error && <Alert type="error" message={error} />}
          {success && <Alert type="success" message={success} />}

          {plan && (
            <div className="flex flex-col lg:flex-row justify-center items-start gap-6 max-w-4xl mx-auto">
              <div className="w-full max-w-md mx-auto lg:mx-0">
                <PaymentCard
                  plan={plan}
                  price={
                    coupon.status === "valid"
                      ? coupon.finalPrice
                      : plan.originalPrice
                  }
                  onPaymentClick={handlePayment}
                  loading={loading}
                  disabled={paymentStatus === "success"}
                  coupon={coupon}
                />
              </div>
              <div className="hidden lg:block w-full max-w-sm mx-auto lg:mx-0">
                <CouponCard coupon={coupon} />
              </div>
            </div>
          )}
        </div>
      </div>

      <PaymentStatusModal
        status={paymentStatus === "processing" ? "processing" : null}
        onClose={() => {}}
      />
    </>
  );
};

export default PaymentPage;
