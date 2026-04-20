import express from "express";
import adminCredController from "../admin-controllers/adminCred.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.put("/profile", adminCredController.updateAdminProfile);

export default router;
