import AppError from "../utils/AppError.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import mobileCampaignService from "../admin-services/mobileCampaign.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const createCampaign = async (req, res, next) => {
  try {
    const { name, planType } = req.body;
    if (!name?.trim()) {
      throw new AppError("Campaign name is required", 400, "NAME_REQUIRED");
    }
    if (!["FREE", "TRY", "PRO"].includes((planType || "").toUpperCase())) {
      throw new AppError(
        "planType must be FREE, TRY, or PRO",
        400,
        "INVALID_PLAN_TYPE",
      );
    }
    const campaign = await mobileCampaignService.createCampaign({
      name,
      planType,
      adminId: req.user.id,
    });
    res.status(201).json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
};

const listCampaigns = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const archived = req.query.archived === "true";
    const result = await mobileCampaignService.listCampaigns({
      page,
      limit,
      archived,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const archiveCampaign = async (req, res, next) => {
  try {
    const archive = req.body.archive !== false;
    const campaign = await mobileCampaignService.archiveCampaign(
      req.params.id,
      archive,
    );
    res.json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
};

const getCampaignById = async (req, res, next) => {
  try {
    const campaign = await mobileCampaignService.getCampaignById(req.params.id);
    res.json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
};

const processCsv = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError("CSV file is required", 400, "FILE_REQUIRED");
    }
    const campaign = await mobileCampaignService.processCsv({
      campaignId: req.params.id,
      csvBuffer: req.file.buffer,
    });
    res.status(202).json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
};

const downloadTokenReport = async (req, res, next) => {
  try {
    const csv = await mobileCampaignService.generateTokenReport(req.params.id);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="mobile-token-report-${req.params.id}.csv"`,
    );
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

const downloadTemplate = async (req, res, next) => {
  try {
    const templatePath = path.join(
      __dirname,
      "../utils/templates/mobileCampaignTemplate.html",
    );
    if (!fs.existsSync(templatePath)) {
      throw new AppError("Template not found", 404, "TEMPLATE_NOT_FOUND");
    }
    res.setHeader("Content-Type", "text/html");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="scoreboat-mobile-campaign-template.html"',
    );
    res.sendFile(templatePath);
  } catch (err) {
    next(err);
  }
};

export default {
  createCampaign,
  listCampaigns,
  getCampaignById,
  processCsv,
  archiveCampaign,
  downloadTokenReport,
  downloadTemplate,
};
