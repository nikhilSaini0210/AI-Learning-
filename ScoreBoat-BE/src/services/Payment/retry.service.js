import Payment from "../../models/Payment.js";
import Plan from "../../models/plans.js";
import AppError from "../../utils/AppError.js";
import { ERRORS } from "../../utils/errorUtils.js";
import { razorpay } from "../../utils/razorpayCong/razorayConfig.js";

const retryPayment = async ({ paymentId }) => {
  const plan = await Plan.findOne({
    code: failedPayment.planType,
    isActive: true,
  });
  if (!plan) {
    throw new AppError(
      ERRORS.INVALID_PLAN_TYPE.message,
      ERRORS.INVALID_PLAN_TYPE.status,
      ERRORS.INVALID_PLAN_TYPE.code,
    );
  }
  const failedPayment = await Payment.findById(paymentId);

  if (!failedPayment) {
    throw new AppError(
      ERRORS.PAYMENT_NOT_FOUND.message,
      ERRORS.PAYMENT_NOT_FOUND.status,
      ERRORS.PAYMENT_NOT_FOUND.code,
    );
  }

  if (failedPayment.status === "SUCCESS") {
    throw new AppError(
      ERRORS.PAYMENT_ALREADY_SUCCESSFUL.message,
      ERRORS.PAYMENT_ALREADY_SUCCESSFUL.status,
      ERRORS.PAYMENT_ALREADY_SUCCESSFUL.code,
    );
  }

  if (failedPayment.attempts >= 3) {
    throw new AppError(
      ERRORS.MAX_RETRY_ATTEMPTS_REACHED.message,
      ERRORS.MAX_RETRY_ATTEMPTS_REACHED.status,
      ERRORS.MAX_RETRY_ATTEMPTS_REACHED.code,
    );
  }

  const options = {
    amount: plan.price * 100,
    currency: "INR",
    receipt: `retry_${failedPayment._id}_${Date.now()}`,
    notes: {
      userId: failedPayment.userId.toString(),
      planType: failedPayment.planType,
      email: failedPayment.email ? failedPayment.email : null,
      mobile: failedPayment.mobile ? failedPayment.mobile : null,
      retry_attempt: failedPayment.attempts + 1,
      original_payment_id: failedPayment._id.toString(),
    },
  };

  const order = await razorpay.orders.create(options);

  const retryPayment = new Payment({
    userId: failedPayment.userId,
    planType: failedPayment.planType,
    amount: failedPayment.amount,
    razorpayOrderId: order.id,
    email: failedPayment.email ? failedPayment.email : null,
    mobile: failedPayment.mobile ? failedPayment.mobile : null,
    paidAt: new Date(order.created_at * 1000),
    status: "PENDING",
    attempts: failedPayment.attempts + 1,
    metadata: new Map(
      Object.entries({
        orderId: order.id,
        receipt: options.receipt,
        original_payment_id: failedPayment._id.toString(),
        retry_number: failedPayment.attempts + 1,
      }),
    ),
  });

  await retryPayment.save();

  failedPayment.metadata.set("retry_payment_id", retryPayment._id.toString());
  await failedPayment.save();

  return {
    order,
    payment: retryPayment,
  };
};

const getRetryHistory = async (userId) => {
  const payments = await Payment.find({ userId })
    .sort({ createdAt: -1 })
    .lean();

  const grouped = {};

  payments.forEach((payment) => {
    const originalId =
      payment.metadata?.original_payment_id || payment._id.toString();
    if (!grouped[originalId]) {
      grouped[originalId] = [];
    }
    grouped[originalId].push(payment);
  });

  return Object.values(grouped).map((group) => ({
    attempts: group,
    totalAttempts: group.length,
    lastStatus: group[0].status,
    lastAttemptDate: group[0].createdAt,
  }));
};

export default {
  retryPayment,
  getRetryHistory,
};
