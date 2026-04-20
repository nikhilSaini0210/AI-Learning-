import express from "express";
import promoController from "../controllers/promo.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/:campaignId", promoController.getCampaign);
router.post("/claim", promoController.claimCampaign);
router.post("/attach", requireAuth, promoController.attachCampaignToUser);

export default router;
