import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import { runValidation } from "../utils/runValidation.js";
import planController from "../admin-controllers/plan.controller.js";
import { paramsValidators } from "../admin-middlewares/admin.validators.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/plans", planController.getAllPlans);

router.get(
  "/plans/:id",
  paramsValidators,
  runValidation,
  planController.getPlanById,
);

router.post("/plans", planController.createPlan);

router.put(
  "/plans/:id",
  paramsValidators,
  runValidation,
  planController.updatePlan,
);

router.delete(
  "/plans/:id",
  paramsValidators,
  runValidation,
  planController.deletePlan,
);

export default router;
