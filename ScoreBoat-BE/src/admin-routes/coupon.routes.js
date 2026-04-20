import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import { runValidation } from "../utils/runValidation.js";
import couponController from "../admin-controllers/coupon.controller.js";
import { paramsValidators } from "../admin-middlewares/admin.validators.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/coupons", couponController.getAllCoupons);

router.get(
  "/coupons/:id",
  paramsValidators,
  runValidation,
  couponController.getCouponById,
);

router.post("/coupons", couponController.createCoupon);

router.put(
  "/coupons/:id",
  paramsValidators,
  runValidation,
  couponController.updateCoupon,
);

router.delete(
  "/coupons/:id",
  paramsValidators,
  runValidation,
  couponController.deleteCoupon,
);

router.patch(
  "/coupons/:id/toggle-status",
  paramsValidators,
  runValidation,
  couponController.toggleCouponStatus,
);

export default router;
