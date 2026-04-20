import express from "express";
import {
  requireAuth,
  requireVerifiedUser,
} from "../middlewares/auth.middleware.js";
import couponController from "../controllers/coupon.controller.js";

const router = express.Router();

router.use(requireAuth, requireVerifiedUser);

// Validate coupon code
router.post("/validate", couponController.validateCoupon);

// Get available coupons for user
router.get("/available", couponController.getAvailableCoupons);

export default router;