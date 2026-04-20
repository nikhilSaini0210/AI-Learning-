import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import userController from "../admin-controllers/user.controller.js";
import { runValidation } from "../utils/runValidation.js";
import { adminRegisterValidators } from "../middlewares/validate.middleware.js";
import {
  paramsUserValidators,
  paramsValidators,
} from "../admin-middlewares/admin.validators.js";
import campaignController from "../admin-controllers/campaign.controller.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/users", userController.getAllUsers);
router.post(
  "/users",
  adminRegisterValidators,
  runValidation,
  userController.createUser,
);
router.get(
  "/users/:id",
  paramsValidators,
  runValidation,
  userController.getUserById,
);
router.put(
  "/users/:id",
  paramsValidators,
  runValidation,
  userController.updateUser,
);
router.delete(
  "/users/:id",
  paramsValidators,
  runValidation,
  userController.deleteUser,
);

router.post(
  "/users/:userId/block/temporary",
  paramsUserValidators,
  runValidation,
  userController.blockUserTemporarily,
);
router.delete(
  "/users/:userId/block/temporary",
  paramsUserValidators,
  runValidation,
  userController.unblockUserTemporarily,
);

router.post(
  "/users/:userId/block/permanent",
  paramsUserValidators,
  runValidation,
  userController.blockUserPermanently,
);
router.delete(
  "/users/:userId/block/permanent",
  paramsUserValidators,
  runValidation,
  userController.unblockUserPermanently,
);

// Campaign management (admin only)
router.post("/campaigns", campaignController.createCampaign);
router.get("/campaigns", campaignController.listCampaigns);
router.post("/campaigns/:campaignId/generate-link", campaignController.generateLink);

export default router;
