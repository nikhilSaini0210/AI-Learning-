import campaignsService from "../admin-services/campaigns.service.js";
import AppError from "../utils/AppError.js";

const createCampaign = async (req, res, next) => {
  try {
    const { name, description, startsAt, expiresAt, promoConfig } = req.body;
    if (!name) throw new AppError("Name is required", 400, "VALIDATION_ERROR");
    const createdBy = req.user && (req.user.id || req.user._id);
    const campaign = await campaignsService.createCampaign({ name, description, startsAt, expiresAt, promoConfig, createdBy });
    res.status(201).json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
};

const listCampaigns = async (req, res, next) => {
  try {
    const campaigns = await campaignsService.listCampaigns();
    res.status(200).json({ success: true, data: campaigns });
  } catch (err) {
    next(err);
  }
};

const generateLink = async (req, res, next) => {
  try {
    const { campaignId } = req.params;
    const result = await campaignsService.generateMagicLink(campaignId);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export default { createCampaign, listCampaigns, generateLink };
