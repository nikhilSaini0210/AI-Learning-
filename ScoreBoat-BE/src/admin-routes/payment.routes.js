import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import paymentController from "../admin-controllers/payment.controller.js";
import {
  paramsUserValidators,
  paramsValidators,
} from "../admin-middlewares/admin.validators.js";
import { runValidation } from "../utils/runValidation.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/payments", paymentController.getAllPayments);
router.get(
  "/payments/:id",
  paramsValidators,
  runValidation,
  paymentController.getPaymentDetails
);

router.get(
  "/payments/user/:userId",
  paramsUserValidators,
  runValidation,
  paymentController.getUserPaymentHistory
);

router.post("/payments/export", paymentController.exportPayments);

export default router;
