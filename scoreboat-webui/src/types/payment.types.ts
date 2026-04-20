import type { PublicPricingPlan } from ".";

export interface PricingPlan {
  _id: string;
  name: string;
  planType: string;
  subtitle: string;
  price: string;
  originalPrice: number;
  discount?: string;
  mrp?: string;
  badge?: string;
  period: string;
  popular: boolean;
  gradient: string;
  features: string[];
  cta: string;
}

export type PlanType = "TRY" | "PRO";

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED";

export interface Plan {
  name: string;
  price: number;
  mrp: number;
  features: string[];
  totalExams: number;
  duration: number;
  formats: number[];
}

export interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface CreateOrderRequest {
  planType: PlanType;
  email?: string;
  mobile?: string;
  promoCode?: string;
}

export interface CreateOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  paymentId: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  data: {
    paymentId: string;
  };
}

export interface Payment {
  _id: string;
  userId: string;
  planType: PlanType;
  amount: number;
  status: PaymentStatus;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  paymentMethod?: string;
  createdAt: string;
  failureReason?: string;
  attempts: number;
  invoiceUrl?: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpayResponse) => void;
  modal: {
    ondismiss: () => void;
  };
}

export interface RetryPaymentResponse {
  success: boolean;
  message: string;
  data: {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    paymentId: string;
    retryAttempt: number;
  };
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, handler: (response: any) => void) => void;
    };
  }
}

export const getFormatPricingPlans = (plan: PublicPricingPlan): PricingPlan => {
  const duration =
    plan.durationMonths === null ? "Lifetime" : `${plan.durationMonths} Months`;

  const isFree = plan.code === "FREE";
  const isTry = plan.code === "TRY";
  const isPro = plan.code === "PRO";

  return {
    _id: plan._id,
    name: plan.name,
    planType: plan.code,
    subtitle: isFree
      ? "Start practicing for free"
      : isTry
        ? "Perfect to get started"
        : "Best value for serious aspirants",

    price: isFree ? "Free" : `₹${plan.price}`,
    originalPrice: plan.price,
    discount: !isFree
      ? `Save ${Math.round(((plan.price * 1.5 - plan.price) / (plan.price * 1.5)) * 100)}%`
      : undefined,
    mrp: !isFree ? `₹${Math.round(plan.price * 1.5)}` : undefined,
    period: duration,

    popular: isTry,
    badge: isPro ? "Best Value" : isTry ? "Most Popular" : undefined,

    gradient: isFree
      ? "from-slate-400 to-slate-300"
      : isTry
        ? "from-blue-500 to-cyan-400"
        : "from-emerald-500 to-teal-400",

    features: [
      plan.totalExams && `${plan.totalExams} exams total`,
      plan.examsPerMonth && `${plan.examsPerMonth} exams per month`,
      plan.totalMockTests && `${plan.totalMockTests} mock tests total`,
      plan.mockTestsPerMonth &&
        `${plan.mockTestsPerMonth} mock tests per month`,
      `Flashcards: ${plan.flashCardsPerWeek}/week`,
      plan.questionFormats?.length
        ? `Exam formats: ${plan.questionFormats.join(", ")} questions`
        : null,
      "AI-powered mock tests",
      "Advanced analytics & insights",
      "Real-time leaderboard rankings",
    ].filter(Boolean) as string[],

    cta: isFree ? "Start Free" : `Start ${plan.name}`,
  };
};
