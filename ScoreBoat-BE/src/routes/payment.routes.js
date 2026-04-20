import express from "express";
import {
  requireAuth,
  requireVerifiedUser,
} from "../middlewares/auth.middleware.js";
import { paymentCreateLimiter } from "../middlewares/rateLimiter.middleware.js";
import paymentController from "../controllers/payment/payment.controller.js";
import retryController from "../controllers/payment/retry.controller.js";
import webhookController from "../controllers/payment/webhook.controller.js";

const router = express.Router();

router.use(requireAuth, requireVerifiedUser);

router.post("/create-order", paymentCreateLimiter, paymentController.createOrder);
router.post("/verify", paymentController.verifyPayment);
router.post("/failure", paymentController.handleFailure);
router.post("/cancel", paymentController.cancelPayment);
router.get("/:paymentId/status", paymentController.getPaymentStatus);
router.get("/user/payments", paymentController.getUserPayments);
router.get("/:paymentId/invoice/download", paymentController.downloadInvoice);

// Resend invoice email (NEW)
router.post("/:paymentId/invoice/resend", paymentController.resendInvoiceEmail);

// Webhook route (NO authentication - verified by signature)
router.post("/webhook", webhookController.handleWebhook);

// Refund routes (admin only)
// router.post(
//   "/refund/full",
//   authenticate,
//   isAdmin,
//   refundController.initiateFullRefund
// );
// router.post(
//   "/refund/partial",
//   authenticate,
//   isAdmin,
//   refundController.initiatePartialRefund
// );
// router.get(
//   "/refund/status/:paymentId",
//   authenticate,
//   refundController.getRefundStatus
// );

// Retry routes
router.post("/retry", retryController.retryPayment);
router.get("/retry/history", retryController.getRetryHistory);

export default router;
