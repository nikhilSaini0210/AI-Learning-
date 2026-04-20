import express from "express";
import multer from "multer";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import mobileCampaignController from "../admin-controllers/mobileCampaign.controller.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "text/csv" ||
      file.mimetype === "application/vnd.ms-excel" ||
      file.originalname.endsWith(".csv")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"), false);
    }
  },
});

router.use(requireAuth, requireAdmin);

router.get("/mobile-campaigns/template", mobileCampaignController.downloadTemplate);

router.post("/mobile-campaigns", mobileCampaignController.createCampaign);
router.get("/mobile-campaigns", mobileCampaignController.listCampaigns);
router.get("/mobile-campaigns/:id", mobileCampaignController.getCampaignById);
router.post(
  "/mobile-campaigns/:id/process",
  upload.single("csv"),
  mobileCampaignController.processCsv
);
router.patch("/mobile-campaigns/:id/archive", mobileCampaignController.archiveCampaign);
router.get(
  "/mobile-campaigns/:id/token-report",
  mobileCampaignController.downloadTokenReport
);

export default router;