import Payment from "../../models/Payment.js";
import Subscription from "../../models/Subscription.js";
import AppError from "../../utils/AppError.js";
import { ERRORS } from "../../utils/errorUtils.js";
import { razorpay } from "../../utils/razorpayCong/razorayConfig.js";

const initiateFullRefund = async ({ paymentId, reason, adminId }) => {
  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new AppError(
      ERRORS.PAYMENT_NOT_FOUND.message,
      ERRORS.PAYMENT_NOT_FOUND.status,
      ERRORS.PAYMENT_NOT_FOUND.code,
    );
  }

  if (payment.status !== "SUCCESS") {
    throw new AppError(
      ERRORS.PAYMENT_NOT_SUCCESSFUL.message,
      ERRORS.PAYMENT_NOT_SUCCESSFUL.status,
      ERRORS.PAYMENT_NOT_SUCCESSFUL.code,
    );
  }

  if (payment.metadata.get("refund_status") === "PROCESSED") {
    throw new AppError(
      ERRORS.PAYMENT_ALREADY_REFUNDED.message,
      ERRORS.PAYMENT_ALREADY_REFUNDED.status,
      ERRORS.PAYMENT_ALREADY_REFUNDED.code,
    );
  }

  const refund = await new Promise((resolve, reject) => {
    razorpay.payments.refund(
      payment.razorpayPaymentId,
      {
        amount: payment.amount * 100,
        notes: {
          reason: reason || "Customer request",
          refunded_by: adminId,
        },
      },
      (err, result) => {
        if (err) reject(err);
        else resolve(result);
      },
    );
  });

  payment.metadata.set("refund_id", refund.id);
  payment.metadata.set("refund_status", "PENDING");
  payment.metadata.set("refund_amount", payment.amount);
  payment.metadata.set("refund_reason", reason);
  payment.metadata.set("refund_initiated_at", new Date().toISOString());
  await payment.save();

  const subscription = await Subscription.findOne({ paymentId: payment._id });
  if (subscription) {
    subscription.isActive = false;
    subscription.metadata = subscription.metadata || new Map();
    subscription.metadata.set("refund_pending", "true");
    await subscription.save();
  }

  return {
    refundId: refund.id,
    amount: refund.amount / 100,
    status: refund.status,
  };
};

const initiatePartialRefund = async ({
  paymentId,
  amount,
  reason,
  adminId,
}) => {
  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new AppError(
      ERRORS.PAYMENT_NOT_FOUND.message,
      ERRORS.PAYMENT_NOT_FOUND.status,
      ERRORS.PAYMENT_NOT_FOUND.code,
    );
  }

  if (payment.status !== "SUCCESS") {
    throw new AppError(
      ERRORS.PAYMENT_NOT_SUCCESSFUL.message,
      ERRORS.PAYMENT_NOT_SUCCESSFUL.status,
      ERRORS.PAYMENT_NOT_SUCCESSFUL.code,
    );
  }

  if (amount > payment.amount) {
    throw new AppError(
      ERRORS.REFUND_AMOUNT_EXCEEDS_PAYMENT.message,
      ERRORS.REFUND_AMOUNT_EXCEEDS_PAYMENT.status,
      ERRORS.REFUND_AMOUNT_EXCEEDS_PAYMENT.code,
    );
  }

  const refund = await new Promise((resolve, reject) => {
    razorpay.payments.refund(
      payment.razorpayPaymentId,
      {
        amount: amount * 100,
        notes: {
          reason: reason || "Partial refund",
          refunded_by: adminId,
        },
      },
      (err, result) => {
        if (err) reject(err);
        else resolve(result);
      },
    );
  });

  payment.metadata.set("partial_refund_id", refund.id);
  payment.metadata.set("partial_refund_status", "PENDING");
  payment.metadata.set("partial_refund_amount", amount);
  payment.metadata.set("partial_refund_reason", reason);
  await payment.save();

  return {
    refundId: refund.id,
    amount: refund.amount / 100,
    status: refund.status,
  };
};

const getRefundStatus = async (paymentId) => {
  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new AppError(
      ERRORS.PAYMENT_NOT_FOUND.message,
      ERRORS.PAYMENT_NOT_FOUND.status,
      ERRORS.PAYMENT_NOT_FOUND.code,
    );
  }

  const refundId = payment.metadata.get("refund_id");

  if (!refundId) {
    throw new AppError(
      ERRORS.REFUND_NOT_FOUND.message,
      ERRORS.REFUND_NOT_FOUND.status,
      ERRORS.REFUND_NOT_FOUND.code,
    );
  }

  const refund = await razorpay.refunds.fetch(refundId);

  return {
    id: refund.id,
    amount: refund.amount / 100,
    status: refund.status,
    createdAt: new Date(refund.created_at * 1000),
  };
};

export default {
  initiateFullRefund,
  initiatePartialRefund,
  getRefundStatus,
};
