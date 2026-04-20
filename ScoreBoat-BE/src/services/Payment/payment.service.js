import Payment from "../../models/Payment.js";
import AppError from "../../utils/AppError.js";
import { createPaymentSignature } from "../../utils/hash.js";
import Subscription from "../../models/Subscription.js";
import { razorpay } from "../../utils/razorpayCong/razorayConfig.js";
import User from "../../models/User.js";
import Plan from "../../models/plans.js";
import invoiceService from "../invoice.service.js";
import config from "../../config/index.js";
import {
  sendInvoiceEmail,
  sendPaymentFailureEmail,
  sendPaymentSuccessEmail,
} from "../../utils/email.js";
import whatsappService from "../whatsapp.service.js";
import { schedulerExpiryJob } from "../../cron/SubscriptionScheduler/public.js";
import { ERRORS } from "../../utils/errorUtils.js";
import cache, { CACHE_KEYS } from "../../utils/cacheService.js";
import couponService from "../coupon.service.js";

const createSubscription = async (payment) => {
  const plan = await Plan.findOne({ code: payment.planType, isActive: true });

  const startDate = new Date();

  const isFree = plan.code === "FREE" && plan.price === 0;

  const expiryDate = isFree
    ? null
    : new Date(startDate.getTime()).setMonth(
        startDate.getMonth() + plan.durationMonths,
      );

  const examsPerMonth = isFree ? 0 : plan.examsPerMonth;
  const mockTestsPerMonth = isFree ? 0 : plan.mockTestsPerMonth;

  let subscription = await Subscription.findOne({ userId: payment.userId });

  const basePayload = {
    userId: payment.userId,
    planType: plan.code,
    price: plan.price,

    flashCardsPerWeek: plan.flashCardsPerWeek,
    flashCardsUsedThisWeek: 0,

    totalExams: plan.totalExams,
    examsUsed: 0,
    examsPerMonth,
    examsUsedThisMonth: 0,

    totalMockTests: plan.totalMockTests,
    mockTestsUsed: 0,
    mockTestsPerMonth,
    mockTestsUsedThisMonth: 0,

    questionFormats: plan.questionFormats,

    startDate,
    expiryDate: expiryDate ? new Date(expiryDate) : null,
    currentMonth: startDate.getMonth() + 1,
    currentYear: startDate.getFullYear(),

    isActive: true,
    paymentId: payment?._id ?? null,
  };

  if (subscription) {
    Object.assign(subscription, basePayload);
  } else {
    subscription = new Subscription(basePayload);
  }

  await subscription.save();

  await User.updateOne(
    { _id: payment.userId },
    { $set: { planType: plan.code } },
  );

  await schedulerExpiryJob(subscription);

  return subscription;
};

const createOrder = async ({ planType, userId, email, mobile, promoCode }) => {
  const plan = await Plan.findOne({ code: planType, isActive: true });

  if (!plan) {
    throw new AppError(
      ERRORS.INVALID_PLAN_TYPE.message,
      ERRORS.INVALID_PLAN_TYPE.status,
      ERRORS.INVALID_PLAN_TYPE.code,
    );
  }

  if (!userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const hasValidEmail =
    email && typeof email === "string" && email.includes("@");

  const hasValidMobile =
    mobile && typeof mobile === "string" && mobile.trim().length >= 10;

  if (!hasValidEmail && !hasValidMobile) {
    throw new AppError(
      ERRORS.EMAIL_OR_MOBILE_REQUIRED.message,
      ERRORS.EMAIL_OR_MOBILE_REQUIRED.status,
      ERRORS.EMAIL_OR_MOBILE_REQUIRED.code,
    );
  }

  let amount = plan.price;
  let couponId = null;
  let savings = 0;

  console.log("promoCode", promoCode);

  if (promoCode) {
    const couponDoc = await couponService.validateCouponForBE({
      promoCode,
      originalPrice: plan.price,
      userId,
      planId: plan._id,
    });
    if (couponDoc) {
      amount = couponDoc.amount;
      savings = couponDoc.savings;
      couponId = couponDoc.couponId;
    }
  }

  const hasPromoCode = !!promoCode;
  const hasCouponId = Boolean(couponId);

  const timestamp = Date.now().toString().slice(-8);
  const userIdShort = userId.toString().slice(-8);
  const receipt = `rcpt_${userIdShort}_${timestamp}`;

  const options = {
    amount: Math.round(amount * 100),
    currency: "INR",
    receipt: receipt,
    notes: {
      userId: userId.toString(),
      planType,
      ...(hasValidEmail && { email }),
      ...(hasValidMobile && { mobile }),
      ...(hasPromoCode && { promoCode }),
      ...(hasCouponId && { couponId }),
    },
  };

  console.log("📤 Calling Razorpay API with options:", options);

  let order;
  try {
    order = await razorpay.orders.create(options);
    console.log("✅ Razorpay order created:", order.id);
  } catch (razorpayError) {
    console.error("❌ Razorpay API Error:", razorpayError);
    throw new AppError(
      razorpayError.error?.description || ERRORS.RAZORPAY_API_ERROR.message,
      ERRORS.RAZORPAY_API_ERROR.status,
      ERRORS.RAZORPAY_API_ERROR.code,
    );
  }

  const payment = new Payment({
    userId,
    planType,
    amount: amount,
    originalAmount: plan.price,
    finalAmount: amount,
    couponSavings: savings,
    couponId: couponId,
    razorpayOrderId: order.id,
    email: hasValidEmail ? email : null,
    mobile: hasValidMobile ? mobile : null,
    status: "PENDING",
    metadata: new Map(
      Object.entries({
        orderId: order.id,
        receipt: options.receipt,
      }),
    ),
  });

  await payment.save();

  return { payment, order };
};

const verifyPayment = async ({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  paymentId,
}) => {
  const signBody = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = createPaymentSignature(signBody);

  const isValid = expectedSignature === razorpay_signature;

  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new AppError(
      ERRORS.PAYMENT_NOT_FOUND.message,
      ERRORS.PAYMENT_NOT_FOUND.status,
      ERRORS.PAYMENT_NOT_FOUND.code,
    );
  }

  if (isValid) {
    payment.status = "SUCCESS";
    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;

    const paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);
    payment.paymentMethod = paymentDetails.method;
    payment.paidAt = new Date(paymentDetails.created_at * 1000);

    await payment.save();

    await createSubscription(payment);

    if (payment.couponId) {
      await couponService.applyCoupon({
        couponId: payment.couponId,
        userId: payment.userId,
        orderId: payment._id.toString(),
        discountAmount: payment.couponSavings ?? 0,
      });
    }

    await cache.del(CACHE_KEYS.subscription(payment.userId));
    await cache.del(CACHE_KEYS.user(payment.userId));

    const user = await User.findById(payment.userId);

    let invoiceUrl = null;
    try {
      const invoiceNumber = invoiceService.generateInvoiceNumber(
        payment._id,
        payment.paidAt,
      );

      const invoiceResult = await invoiceService.generateInvoicePDF({
        invoiceNumber,
        userName: user.username,
        userEmail: payment.email,
        userMobile: payment.mobile,
        userAddress: user?.address || null,
        planType: payment.planType,
        amount: payment.amount,
        paidAt: payment.paidAt,
        paymentMethod: payment.paymentMethod,
        transactionId: razorpay_payment_id,
      });

      payment.invoicePath = invoiceResult.filePath;
      payment.invoiceNumber = invoiceNumber;

      await payment.save();

      invoiceUrl = `${config.backendBaseUrl}${config.apiPrefix}/invoices/${invoiceResult.fileName}`;
    } catch (invoiceError) {
      console.error("❌ Invoice generation failed:", invoiceError);
    }

    try {
      if (payment.email && user.email && user.isVerified) {
        await sendPaymentSuccessEmail({
          userEmail: payment.email,
          userName: user.username,
          planType: payment.planType,
          amount: payment.amount,
          invoiceUrl,
          paidAt: payment.paidAt,
        });
      }

      if (payment.mobile && user.mobile && user.isMobileVerified) {
        await whatsappService.sendWhatsAppPaymentSuccess({
          userName: user.username,
          phone: payment.mobile,
          planType: payment.planType,
          amount: payment.amount,
          paidAt: payment.paidAt,
        });
      }

      if (invoiceUrl) {
        if (payment.email && user.email && user.isVerified) {
          await sendInvoiceEmail({
            userEmail: payment.email,
            userName: user?.username,
            invoiceNumber: payment.invoiceNumber,
            planType: payment.planType,
            amount: payment.amount,
            paidAt: payment.paidAt,
            invoiceUrl,
          });
        }

        if (payment.mobile && user.mobile && user.isMobileVerified) {
          await whatsappService.sendWhatsAppInvoice({
            phone: payment.mobile,
            userName: user.username,
            invoiceNumber: payment.invoiceNumber,
            planType: payment.planType,
            amount: payment.amount,
            paidAt: payment.paidAt,
            invoiceUrl,
          });
        }
      }
    } catch (emailError) {
      console.error("❌ Email sending failed:", emailError);
      // Don't fail the payment if email fails
    }

    return {
      success: true,
      paymentId: payment._id,
      invoiceUrl,
    };
  } else {
    payment.status = "FAILED";
    payment.failureReason = "Signature verification failed";
    payment.attempts += 1;
    await payment.save();

    try {
      const user = await User.findById(payment.userId);
      if (payment.email && user.email && user.isVerified) {
        await sendPaymentFailureEmail({
          userEmail: payment.email,
          userName: user.username,
          planType: payment.planType,
          amount: payment.amount,
          failureReason: "Signature verification failed",
          retryUrl: `${config.frontendBaseUrl}/payment-failed/${payment._id}`,
        });
      }

      if (payment.mobile && user.mobile && user.isMobileVerified) {
        await whatsappService.sendWhatsAppPaymentFailure({
          phone: payment.mobile,
          userName: user.username,
          planType: payment.planType,
          amount: payment.amount,
          failureReason: "Signature verification failed",
          retryUrl: `${config.frontendBaseUrl}/payment-failed/${payment._id}`,
        });
      }
    } catch (emailError) {
      console.error("❌ Email sending failed:", emailError);
    }

    throw new AppError(
      ERRORS.PAYMENT_VERIFICATION_FAILED.message,
      ERRORS.PAYMENT_VERIFICATION_FAILED.status,
      ERRORS.PAYMENT_VERIFICATION_FAILED.code,
    );
  }
};

const handleFailure = async ({ paymentId, error }) => {
  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new AppError(
      ERRORS.PAYMENT_NOT_FOUND.message,
      ERRORS.PAYMENT_NOT_FOUND.status,
      ERRORS.PAYMENT_NOT_FOUND.code,
    );
  }

  payment.status = "FAILED";
  payment.failureReason = error?.description || "Payment failed";
  payment.attempts += 1;
  await payment.save();

  try {
    const user = await User.findById(payment.userId);
    if (payment.email && user.email && user.isVerified) {
      await sendPaymentFailureEmail({
        userEmail: payment.email,
        userName: user.username,
        planType: payment.planType,
        amount: payment.amount,
        failureReason: payment.failureReason,
        retryUrl: `${config.frontendBaseUrl}/payment-failed/${payment._id}`,
      });
    }

    if (payment.mobile && user.mobile && user.isMobileVerified) {
      await whatsappService.sendWhatsAppPaymentFailure({
        phone: payment.mobile,
        userName: user.username,
        planType: payment.planType,
        amount: payment.amount,
        failureReason: payment.failureReason,
        retryUrl: `${config.frontendBaseUrl}/payment-failed/${payment._id}`,
      });
    }
  } catch (emailError) {
    console.error("❌ Email sending failed:", emailError);
  }

  return {
    success: true,
    message: "Failure recorded",
  };
};

const cancelPayment = async ({ paymentId }) => {
  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new AppError(
      ERRORS.PAYMENT_NOT_FOUND.message,
      ERRORS.PAYMENT_NOT_FOUND.status,
      ERRORS.PAYMENT_NOT_FOUND.code,
    );
  }

  if (payment.status === "SUCCESS") {
    throw new AppError(
      ERRORS.PAYMENT_ALREADY_COMPLETED.message,
      ERRORS.PAYMENT_ALREADY_COMPLETED.status,
      ERRORS.PAYMENT_ALREADY_COMPLETED.code,
    );
  }

  payment.status = "CANCELLED";
  await payment.save();

  return {
    success: true,
    message: "Payment cancelled",
  };
};

const getPaymentStatus = async (paymentId) => {
  const payment = await Payment.findById(paymentId).lean();

  if (!payment) {
    throw new AppError(
      ERRORS.PAYMENT_NOT_FOUND.message,
      ERRORS.PAYMENT_NOT_FOUND.status,
      ERRORS.PAYMENT_NOT_FOUND.code,
    );
  }

  return {
    id: payment._id,
    status: payment.status,
    amount: payment.amount,
    razorpayPaymentId: payment.razorpayPaymentId,
    paymentMethod: payment.paymentMethod,
    planType: payment.planType,
    createdAt: payment.paidAt,
    invoiceUrl: payment.invoicePath
      ? `${config.backendBaseUrl}${config.apiPrefix}/invoices/${payment.invoiceNumber}.pdf`
      : null,
  };
};

const getUserPayments = async (userId, { status, limit = 10, page = 1 }) => {
  const query = { userId };
  if (status) {
    query.status = status;
  }

  const payments = await Payment.find(query)
    .select("-webhookPayload -razorpaySignature -__v")
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit))
    .lean();

  const total = await Payment.countDocuments(query);

  const paymentsWithInvoices = payments.map((payment) => ({
    ...payment,
    invoiceUrl: payment.invoicePath
      ? `${config.backendBaseUrl}${config.apiPrefix}/invoices/${payment.invoiceNumber}.pdf`
      : null,
  }));

  return {
    payments: paymentsWithInvoices,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / parseInt(limit)),
    },
  };
};

const downloadInvoice = async (paymentId) => {
  const payment = await Payment.findById(paymentId).lean();

  if (!payment) {
    throw new AppError(
      ERRORS.PAYMENT_NOT_FOUND.message,
      ERRORS.PAYMENT_NOT_FOUND.status,
      ERRORS.PAYMENT_NOT_FOUND.code,
    );
  }

  if (!payment.invoicePath) {
    throw new AppError(
      ERRORS.INVOICE_NOT_FOUND.message,
      ERRORS.INVOICE_NOT_FOUND.status,
      ERRORS.INVOICE_NOT_FOUND.code,
    );
  }

  return {
    filePath: payment.invoicePath,
    fileName: `invoice_${payment.invoiceNumber}.pdf`,
  };
};

export default {
  createOrder,
  verifyPayment,
  handleFailure,
  cancelPayment,
  getPaymentStatus,
  createSubscription,
  getUserPayments,
  downloadInvoice,
};
