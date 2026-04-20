import { parse } from "csv-parse/sync";
import MobileCampaign from "../models/MobileCampaign.js";
import CampaignLoginToken from "../models/CampaignLoginToken.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import {
  randomToken,
  hashToken,
  generateTemporaryPassword,
  hashPassword,
} from "../utils/hash.js";
import logger from "../utils/logger.js";
import config from "../config/index.js";
import whatsappService from "../services/whatsapp.service.js";
import smsService from "../services/sms.service.js";

const PHONE_REGEX = /^\+?[1-9]\d{1,14}$/;
const MAX_ROWS = 5000;
const TOKEN_EXPIRY_DAYS = 30;

const extractPhoneAndCountryCode = (phoneString) => {
  let input = phoneString.trim().replace(/\s+/g, "");

  if (input.startsWith("+91")) {
    return {
      countryCode: "+91",
      phone: input.slice(3),
    };
  }

  if (input.startsWith("91") && input.length > 10) {
    return {
      countryCode: "+91",
      phone: input.slice(2),
    };
  }

  if (/^\d{10}$/.test(input)) {
    return {
      countryCode: "+91",
      phone: input,
    };
  }

  if (input.startsWith("+")) {
    const match = input.match(/^\+(\d{1,3})(\d{6,})$/);
    if (match) {
      return {
        countryCode: `+${match[1]}`,
        phone: match[2],
      };
    }
  }

  return {
    countryCode: "+91",
    phone: input.replace(/^\+?91/, ""),
  };
};

const createCampaign = async ({ name, planType, adminId }) => {
  const campaign = new MobileCampaign({
    name: name.trim(),
    planType: planType.toUpperCase(),
    createdBy: adminId,
  });
  await campaign.save();
  return campaign;
};

const listCampaigns = async ({
  page = 1,
  limit = 20,
  archived = false,
} = {}) => {
  const filter = { isArchived: archived };
  const skip = (page - 1) * limit;
  const [campaigns, total] = await Promise.all([
    MobileCampaign.find(filter)
      .select("-results")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    MobileCampaign.countDocuments(filter),
  ]);
  return {
    campaigns,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
};

const archiveCampaign = async (id, archive) => {
  const campaign = await MobileCampaign.findByIdAndUpdate(
    id,
    { isArchived: archive, archivedAt: archive ? new Date() : null },
    { new: true },
  ).select("-results");
  if (!campaign) {
    throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
  }
  return campaign;
};

const getCampaignById = async (id) => {
  const campaign = await MobileCampaign.findById(id);
  if (!campaign) {
    throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
  }
  return campaign;
};

const processCsv = async ({ campaignId, csvBuffer }) => {
  const campaign = await MobileCampaign.findById(campaignId);
  if (!campaign) {
    throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
  }
  if (campaign.status !== "pending") {
    throw new AppError(
      "Campaign has already been processed or is currently processing",
      409,
      "CAMPAIGN_ALREADY_PROCESSED",
    );
  }

  // Parse CSV — one phone number per row, no header
  let rows;
  try {
    rows = parse(csvBuffer, { skip_empty_lines: true, trim: true });
  } catch (err) {
    throw new AppError("Invalid CSV file", 400, "INVALID_CSV");
  }

  const phones = rows.map((r) => (Array.isArray(r) ? r[0] : r)).filter(Boolean);

  if (phones.length === 0) {
    throw new AppError("CSV file is empty", 400, "EMPTY_CSV");
  }
  if (phones.length > MAX_ROWS) {
    throw new AppError(
      `CSV must not exceed ${MAX_ROWS} rows (found ${phones.length})`,
      400,
      "CSV_TOO_LARGE",
    );
  }

  // Mark as processing and return immediately — actual work runs in background
  campaign.status = "processing";
  campaign.processingStartedAt = new Date();
  campaign.totalPhones = phones.length;
  await campaign.save();

  // Fire-and-forget: process phones after the HTTP response is sent
  setImmediate(() => {
    _processCampaignPhones(campaign._id, campaign.planType, phones).catch(
      (err) => logger.error("Campaign background processing failed: %o", err),
    );
  });

  return campaign;
};

// Runs in background after HTTP response is already sent
const _processCampaignPhones = async (campaignId, planType, phones) => {
  const results = [];
  let created = 0;
  let skipped = 0;
  let failed = 0;

  try {
    for (const rawPhone of phones) {
      const { countryCode, phone } = extractPhoneAndCountryCode(rawPhone);

      // Validate the extracted phone number
      const fullPhone = `${countryCode}${phone}`;
      if (!PHONE_REGEX.test(fullPhone)) {
        results.push({
          phone: fullPhone,
          countryCode,
          status: "failed",
          note: "Invalid phone format",
        });
        failed++;
        continue;
      }

      const existing = await User.findOne({ phone: fullPhone }).lean();
      if (existing) {
        results.push({
          phone: fullPhone,
          countryCode,
          status: "skipped",
          note: "Already exists",
        });
        skipped++;
        continue;
      }

      try {
        const username = fullPhone.replace(/[^a-zA-Z0-9_]/g, "_");

        const user = new User({
          mobile: phone,
          mobileCountryCode: countryCode,
          username,
          roles: ["student"],
          isMobileVerified: true,
          mobileVerifiedAt: new Date(),
          isAcceptPrivacy: true,
          provider: "mobile",
          planType,
          account: { planType },
          promotion: { campaignId: campaignId.toString() },
        });
        await user.save();

        const rawTokenValue = randomToken(40);
        const tokenHashValue = hashToken(rawTokenValue);
        const expiresAt = new Date(
          Date.now() + TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
        );

        await CampaignLoginToken.create({
          userId: user._id,
          campaignId,
          tokenHash: tokenHashValue,
          expiresAt,
        });

        const magicLoginUrl = `${config.frontendBaseUrl}/magic-login?token=${rawTokenValue}`;

        results.push({
          phone: fullPhone,
          countryCode,
          status: "created",
          userId: user._id,
          magicLoginUrl,
        });

        created++;

        const waRes = await whatsappService.sendWhatsAppMobileCampaign({
          userName: username,
          magicLoginUrl,
          phone: fullPhone,
        });

        if (!waRes.success) {
          await smsService.sendSMS({
            mobile: fullPhone,
            otp: magicLoginUrl,
          });
        }
      } catch (rowErr) {
        logger.error(
          "Failed to create user for phone %s: %o",
          fullPhone,
          rowErr,
        );
        results.push({
          phone: fullPhone,
          countryCode,
          status: "failed",
          note: "Internal error",
        });
        failed++;
      }
    }
  } catch (err) {
    logger.error("Campaign processing crashed: %o", err);
  }

  const finalStatus = results.some(
    (r) => r.status === "created" || r.status === "skipped",
  )
    ? "completed"
    : failed === results.length && results.length > 0
      ? "failed"
      : "completed";

  await MobileCampaign.findByIdAndUpdate(campaignId, {
    status: finalStatus,
    created,
    skipped,
    failed,
    results,
    completedAt: new Date(),
  });

  logger.info(
    "Campaign %s completed: created=%d skipped=%d failed=%d",
    campaignId,
    created,
    skipped,
    failed,
  );
};

const generateTokenReport = async (campaignId) => {
  const campaign = await MobileCampaign.findById(campaignId).lean();
  if (!campaign) {
    throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
  }
  if (campaign.status !== "completed") {
    throw new AppError(
      "Token report is only available for completed campaigns",
      400,
      "CAMPAIGN_NOT_COMPLETED",
    );
  }

  const lines = ["phone,country_code,magic_login_url,plan_type,status"];
  for (const row of campaign.results) {
    const url = row.magicLoginUrl ?? "";
    lines.push(
      `${row.phone},${row.countryCode || "+91"},${url},${campaign.planType},${row.status}`,
    );
  }
  return lines.join("\n");
};

export default {
  createCampaign,
  listCampaigns,
  getCampaignById,
  processCsv,
  archiveCampaign,
  generateTokenReport,
};
