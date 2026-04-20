// scoreboat-api/src/admin-routes/emailCampaign.routes.js
import express from "express";
import multer from "multer";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import emailCampaignController from "../admin-controllers/emailCampaign.controller.js";

const router = express.Router();

// Memory storage — CSV is processed in-memory, not saved to disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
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

// IMPORTANT: /template must be registered BEFORE /:id to avoid Express
// treating the string "template" as an :id parameter.
router.get("/email-campaigns/template", emailCampaignController.downloadTemplate);

router.post("/email-campaigns", emailCampaignController.createCampaign);
router.get("/email-campaigns", emailCampaignController.listCampaigns);
router.get("/email-campaigns/:id", emailCampaignController.getCampaignById);
router.post(
  "/email-campaigns/:id/process",
  upload.single("csv"),
  emailCampaignController.processCsv
);
router.patch("/email-campaigns/:id/archive", emailCampaignController.archiveCampaign);
router.get(
  "/email-campaigns/:id/token-report",
  emailCampaignController.downloadTokenReport
);

export default router;
