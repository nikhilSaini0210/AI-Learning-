import Payment from "../../models/Payment.js";
import Subscription from "../../models/Subscription.js";
import AppError from "../../utils/AppError.js";
import { ERRORS } from "../../utils/errorUtils.js";
import { verifyWebhookSignature } from "../../utils/hash.js";
import paymentService from "./payment.service.js";

const handleWebhook = async (body, signature) => {
  if (!verifyWebhookSignature(body, signature)) {
    throw new AppError(
      ERRORS.WEBHOOK_INVALID_SIGNATURE.message,
      ERRORS.WEBHOOK_INVALID_SIGNATURE.status,
      ERRORS.WEBHOOK_INVALID_SIGNATURE.code,
    );
  }

  const event = body.event;
  const payload = body.payload;

  console.log(`Webhook received: ${event}`);

  switch (event) {
    case "payment.authorized":
      return await handlePaymentAuthorized(payload);
    case "payment.captured":
      return await handlePaymentCaptured(payload);
    case "payment.failed":
      return await handlePaymentFailed(payload);
    case "order.paid":
      return await handleOrderPaid(payload);
    case "refund.created":
      return await handleRefundCreated(payload);
    case "refund.processed":
      return await handleRefundProcessed(payload);
    default:
      console.log(`Unhandled webhook event: ${event}`);
      return { status: "ignored" };
  }
};

const handlePaymentAuthorized = async (payload) => {
  const payment = await Payment.findOne({
    razorpayOrderId: payload.payment.entity.order_id,
  });

  if (payment) {
    payment.razorpayPaymentId = payload.payment.entity.id;
    payment.status = "PENDING";
    payment.metadata.set("authorized_at", new Date().toISOString());
    await payment.save();
    console.log(`Payment authorized: ${payment._id}`);
  }

  return { status: "processed" };
};

const handlePaymentCaptured = async (payload) => {
  const payment = await Payment.findOne({
    razorpayPaymentId: payload.payment.entity.id,
  });

  if (payment && payment.status !== "SUCCESS") {
    payment.status = "SUCCESS";
    payment.paymentMethod = payload.payment.entity.method;
    payment.metadata.set("captured_at", new Date().toISOString());
    await payment.save();

    await paymentService.createSubscription(payment);
    console.log(`Payment captured: ${payment._id}`);
  }

  return { status: "processed" };
};

const handlePaymentFailed = async (payload) => {
  const payment = await Payment.findOne({
    razorpayOrderId: payload.payment.entity.order_id,
  });

  if (payment) {
    payment.status = "FAILED";
    payment.failureReason =
      payload.payment.entity.error_description || "Payment failed";
    payment.attempts += 1;
    payment.metadata.set("failed_at", new Date().toISOString());
    await payment.save();
    console.log(`Payment failed: ${payment._id}`);
  }

  return { status: "processed" };
};

const handleOrderPaid = async (payload) => {
  const payment = await Payment.findOne({
    razorpayOrderId: payload.order.entity.id,
  });

  if (payment) {
    payment.metadata.set("order_paid_at", new Date().toISOString());
    await payment.save();
  }

  return { status: "processed" };
};

const handleRefundCreated = async (payload) => {
  const refund = payload.refund.entity;
  const payment = await Payment.findOne({
    razorpayPaymentId: refund.payment_id,
  });

  if (payment) {
    payment.metadata.set("refund_id", refund.id);
    payment.metadata.set("refund_status", "PENDING");
    payment.metadata.set("refund_amount", refund.amount / 100);
    payment.metadata.set("refund_created_at", new Date().toISOString());
    await payment.save();
  }

  return { status: "processed" };
};

const handleRefundProcessed = async (payload) => {
  const refund = payload.refund.entity;
  const payment = await Payment.findOne({
    razorpayPaymentId: refund.payment_id,
  });

  if (payment) {
    payment.metadata.set("refund_status", "PROCESSED");
    payment.metadata.set("refund_processed_at", new Date().toISOString());
    await payment.save();

    const subscription = await Subscription.findOne({ paymentId: payment._id });
    if (subscription) {
      subscription.isActive = false;
      subscription.metadata = subscription.metadata || new Map();
      subscription.metadata.set("refunded", "true");
      await subscription.save();
    }
  }

  return { status: "processed" };
};

export default {
  handleWebhook,
};
