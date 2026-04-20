import config from "../../config/index.js";
import Payment from "../../models/Payment.js";
import User from "../../models/User.js";
import paymentService from "../../services/Payment/payment.service.js";
import AppError from "../../utils/AppError.js";
import path from "path";
import { ERRORS } from "../../utils/errorUtils.js";

const createOrder = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user._id;
    const { planType, email, mobile, promoCode } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      throw new AppError(
        ERRORS.USER_NOT_FOUND.message,
        ERRORS.USER_NOT_FOUND.status,
        ERRORS.USER_NOT_FOUND.code,
      );
    }

    let phoneNumber;
    if (user.mobile && user.mobileCountryCode) {
      phoneNumber = `${user.mobileCountryCode}${user.mobile}`;
    }

    const result = await paymentService.createOrder({
      planType,
      userId,
      email: email || user.email,
      mobile: mobile || phoneNumber,
      promoCode,
    });

    return res.status(200).json({
      success: true,
      data: {
        orderId: result.order.id,
        amount: result.order.amount,
        currency: result.order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        paymentId: result.payment._id,
        planName: result.payment.planType,
        email: result.payment.email,
        contact: result.payment.mobile,
      },
    });
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentId,
    } = req.body;

    const result = await paymentService.verifyPayment({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentId,
    });

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const handleFailure = async (req, res, next) => {
  try {
    const { paymentId, error } = req.body;

    const result = await paymentService.handleFailure({
      paymentId,
      error,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelPayment = async (req, res, next) => {
  try {
    const { paymentId } = req.body;

    const result = await paymentService.cancelPayment({ paymentId });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentStatus = async (req, res, next) => {
  try {
    const { paymentId } = req.params;

    const payment = await paymentService.getPaymentStatus(paymentId);

    return res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

const getUserPayments = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user._id;

    const { status, limit, page } = req.query;

    const result = await paymentService.getUserPayments(userId, {
      status,
      limit,
      page,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const downloadInvoice = async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    const userId = req.user?.id || req.user._id;

    const result = await paymentService.downloadInvoice(paymentId);

    // Verify the payment belongs to the user
    const payment = await Payment.findById(paymentId);
    if (payment.userId.toString() !== userId.toString()) {
      throw new AppError(
        ERRORS.UNAUTHORIZED.message,
        ERRORS.UNAUTHORIZED.status,
        ERRORS.UNAUTHORIZED.code,
      );
    }

    // Send the PDF file
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${result.fileName}"`,
    );

    return res.sendFile(path.resolve(result.filePath));
  } catch (error) {
    next(error);
  }
};

const resendInvoiceEmail = async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    const userId = req.user?.id || req.user._id;

    const payment = await Payment.findById(paymentId);

    if (!payment) {
      throw new AppError(
        ERRORS.PAYMENT_NOT_FOUND.message,
        ERRORS.PAYMENT_NOT_FOUND.status,
        ERRORS.PAYMENT_NOT_FOUND.code,
      );
    }

    if (payment.userId.toString() !== userId.toString()) {
      throw new AppError(
        ERRORS.UNAUTHORIZED.message,
        ERRORS.UNAUTHORIZED.status,
        ERRORS.UNAUTHORIZED.code,
      );
    }

    if (payment.status !== "SUCCESS") {
      throw new AppError(
        ERRORS.INVOICE_NOT_AVAILABLE_FOR_UNSUCCESSFUL_PAYMENT.message,
        ERRORS.INVOICE_NOT_AVAILABLE_FOR_UNSUCCESSFUL_PAYMENT.status,
        ERRORS.INVOICE_NOT_AVAILABLE_FOR_UNSUCCESSFUL_PAYMENT.code,
      );
    }

    const user = await User.findById(userId);
    const invoiceUrl = payment.invoicePath
      ? `http://localhost:4000${config.apiPrefix}/invoices/${payment.invoiceNumber}.pdf`
      : null;

    await emailService.sendInvoiceEmail({
      userEmail: payment.email,
      userName: user?.name || user?.firstName || "User",
      invoiceNumber: payment.invoiceNumber,
      planType: payment.planType,
      amount: payment.amount,
      paidAt: payment.paidAt,
      invoiceUrl,
    });

    return res.status(200).json({
      success: true,
      message: "Invoice email sent successfully",
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createOrder,
  verifyPayment,
  handleFailure,
  cancelPayment,
  getPaymentStatus,
  getUserPayments,
  downloadInvoice,
  resendInvoiceEmail,
};
