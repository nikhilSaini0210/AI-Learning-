import PromoCampaign from "../models/PromoCampaign.js";
import AppError from "../utils/AppError.js";
import jwt from "jsonwebtoken";
import config from "../config/index.js";

const createCampaign = async ({ name, description, startsAt, expiresAt, promoConfig, createdBy }) => {
  // generate a URL-safe slug campaignId
  const base = (name || "campaign").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  let campaignId = base;
  let count = 1;
  while (await PromoCampaign.findOne({ campaignId })) {
    campaignId = `${base}-${count++}`;
  }

  const campaign = await PromoCampaign.create({
    campaignId,
    title: name,
    description,
    startsAt: startsAt || new Date(),
    expiresAt: expiresAt || null,
    isActive: true,
    promoExamQuota: promoConfig?.maxExamsAllowed || 0,
    meta: { promoConfig },
    createdBy,
  });

  return campaign;
};

const listCampaigns = async () => {
  const campaigns = await PromoCampaign.find().sort({ createdAt: -1 }).lean();
  return campaigns;
};

const generateMagicLink = async (campaignId) => {
  const campaign = await PromoCampaign.findOne({ campaignId });
  if (!campaign) throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
  if (campaign.expiresAt && new Date() > campaign.expiresAt) throw new AppError("Campaign expired", 410, "CAMPAIGN_EXPIRED");

  const payload = {
    campaignId: campaign.campaignId,
    expiresAt: campaign.expiresAt ? campaign.expiresAt.getTime() : null,
    generatedAt: Date.now(),
  };

  const token = jwt.sign(payload, config.promo.secret, {
    expiresIn: campaign.expiresAt ? Math.max(1, Math.floor((campaign.expiresAt.getTime() - Date.now()) / 1000)) : "7d",
  });

  const url = `${config.frontendBaseUrl}/promo/${encodeURIComponent(campaign.campaignId)}?token=${encodeURIComponent(token)}`;

  campaign.magicLink = {
    url,
    token,
    generatedAt: new Date(),
  };

  await campaign.save();

  return { url, token };
};

export default { createCampaign, listCampaigns, generateMagicLink };
