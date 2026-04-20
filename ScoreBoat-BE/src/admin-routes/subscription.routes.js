import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import {
  checkVerifiedUser,
  requireAdmin,
} from "../admin-middlewares/admin.middleware.js";
import subscriptionController from "../admin-controllers/subscription.controller.js";
import { paramsValidators } from "../admin-middlewares/admin.validators.js";
import { runValidation } from "../utils/runValidation.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.post(
  "/subscriptions",
  checkVerifiedUser,
  subscriptionController.createSubscription,
);

router.get("/subscriptions", subscriptionController.getAllSubscriptions);

router.get(
  "/subscriptions/:id",
  paramsValidators,
  runValidation,
  subscriptionController.getSubscriptionDetails,
);

router.post(
  "/subscriptions/:id/deactivate",
  paramsValidators,
  runValidation,
  subscriptionController.deactivateSubscription,
);
router.post(
  "/subscriptions/:id/reactivate",
  paramsValidators,
  runValidation,
  subscriptionController.reactivateSubscription,
);

router.post(
  "/subscriptions/export",
  subscriptionController.exportSubscriptions,
);

export default router;
