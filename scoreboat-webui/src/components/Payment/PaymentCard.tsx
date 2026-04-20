import React from "react";
import { CheckCircle2, Clock, Loader2, Lock } from "lucide-react";
import type { PricingPlan } from "../../types/payment.types";
import CouponCard from "./CouponCard";
import type { UseCouponResult } from "../../hooks/interface";

interface PaymentCardProps {
  plan: PricingPlan;
  onPaymentClick: () => void;
  loading: boolean;
  disabled?: boolean;
  price: number;
  coupon?: UseCouponResult;
}

const PaymentCard: React.FC<PaymentCardProps> = ({
  plan,
  onPaymentClick,
  loading,
  disabled = false,
  price,
  coupon,
}) => {
  return (
    <div
      className="w-full max-w-md 
      bg-white dark:bg-gray-900 
      rounded-2xl shadow-xl 
      border border-gray-100 dark:border-gray-800 
      overflow-hidden transition-colors duration-200"
    >
      <div
        className="bg-linear-to-r from-blue-600 to-purple-600 
        dark:from-blue-700 dark:to-purple-700 
        px-6 py-8 text-white"
      >
        <h2 className="text-3xl font-bold mb-2">{plan.name}</h2>

        <div className="flex items-baseline gap-3">
          <span className="text-5xl font-bold">{plan.price}</span>
          <span className="text-xl text-white/70 line-through">{plan.mrp}</span>
        </div>

        <div
          className="mt-3 inline-block 
          bg-green-500/90 text-white 
          px-3 py-1 rounded-full 
          text-sm font-semibold shadow"
        >
          {plan.discount}
        </div>
      </div>
      <div className="px-6 py-8">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-lg">
          What's Included:
        </h3>

        <ul className="space-y-4">
          {plan.features.map((feature, index) => (
            <li key={index} className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
              <span className="text-gray-700 dark:text-gray-300">
                {feature}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-3">
          <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="w-4 h-4" />
            <span>Valid for {plan.period}</span>
          </div>
        </div>
      </div>
      <div className="px-6 lg:hidden">
        <CouponCard coupon={coupon} />
      </div>
      <div className="px-6 pb-6">
        <button
          onClick={onPaymentClick}
          disabled={loading || disabled}
          className={`w-full py-4 px-6 rounded-xl font-semibold text-white text-lg 
          transition-all duration-200 ${
            loading || disabled
              ? "bg-gray-400 dark:bg-gray-700 cursor-not-allowed"
              : "bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:shadow-xl transform hover:-translate-y-0.5"
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="animate-spin h-5 w-5" />
              Processing...
            </span>
          ) : (
            `Pay ₹${price}`
          )}
        </button>

        <p className="flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-4">
          <Lock className="w-4 h-4 text-amber-400" />
          <span>Secure payment powered by Razorpay</span>
        </p>
      </div>
    </div>
  );
};

export default PaymentCard;
