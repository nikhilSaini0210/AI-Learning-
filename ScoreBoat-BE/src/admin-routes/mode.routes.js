import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import { runValidation } from "../utils/runValidation.js";
import modeController from "../admin-controllers/mode.controller.js";
import {
  createModeValidators,
  paramsValidators,
} from "../admin-middlewares/admin.validators.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/modes", modeController.getAllModes);

router.get(
  "/modes/:id",
  paramsValidators,
  runValidation,
  modeController.getModeById
);

router.post(
  "/modes",
  createModeValidators,
  runValidation,
  modeController.createMode
);

router.put(
  "/modes/:id",
  paramsValidators,
  runValidation,
  modeController.updateMode
);

router.delete(
  "/modes/:id",
  paramsValidators,
  runValidation,
  modeController.deleteMode
);

export default router;
