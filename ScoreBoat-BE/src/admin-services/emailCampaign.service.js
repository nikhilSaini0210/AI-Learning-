// scoreboat-api/src/admin-services/emailCampaign.service.js
import { parse } from "csv-parse/sync";
import EmailCampaign from "../models/EmailCampaign.js";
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
import { sendCampaignMagicLinkEmail } from "../utils/email.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_ROWS = 5000;
const TOKEN_EXPIRY_DAYS = 30;

const createCampaign = async ({ name, planType, adminId }) => {
  const campaign = new EmailCampaign({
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
    EmailCampaign.find(filter)
      .select("-results")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    EmailCampaign.countDocuments(filter),
  ]);
  return {
    campaigns,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
};

const archiveCampaign = async (id, archive) => {
  const campaign = await EmailCampaign.findByIdAndUpdate(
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
  const campaign = await EmailCampaign.findById(id);
  if (!campaign) {
    throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
  }
  return campaign;
};

const processCsv = async ({ campaignId, csvBuffer }) => {
  const campaign = await EmailCampaign.findById(campaignId);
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

  // Parse CSV — one email per row, no header
  let rows;
  try {
    rows = parse(csvBuffer, { skip_empty_lines: true, trim: true });
  } catch (err) {
    throw new AppError("Invalid CSV file", 400, "INVALID_CSV");
  }

  const emails = rows.map((r) => (Array.isArray(r) ? r[0] : r)).filter(Boolean);

  if (emails.length === 0) {
    throw new AppError("CSV file is empty", 400, "EMPTY_CSV");
  }
  if (emails.length > MAX_ROWS) {
    throw new AppError(
      `CSV must not exceed ${MAX_ROWS} rows (found ${emails.length})`,
      400,
      "CSV_TOO_LARGE",
    );
  }

  // Mark as processing and return immediately — actual work runs in background
  campaign.status = "processing";
  campaign.processingStartedAt = new Date();
  campaign.totalEmails = emails.length;
  await campaign.save();

  // Fire-and-forget: process emails after the HTTP response is sent
  setImmediate(() => {
    _processCampaignEmails(campaign._id, campaign.planType, emails).catch(
      (err) => logger.error("Campaign background processing failed: %o", err),
    );
  });

  return campaign;
};

// Runs in background after HTTP response is already sent
const _processCampaignEmails = async (campaignId, planType, emails) => {
  const results = [];
  let created = 0;
  let skipped = 0;
  let failed = 0;

  try {
    for (const rawEmail of emails) {
      const email = rawEmail.toLowerCase().trim();

      if (!EMAIL_REGEX.test(email)) {
        results.push({ email, status: "failed", note: "Invalid email format" });
        failed++;
        continue;
      }

      const existing = await User.findOne({ email }).lean();
      if (existing) {
        results.push({ email, status: "skipped", note: "Already exists" });
        skipped++;
        continue;
      }

      try {
        const tempPassword = generateTemporaryPassword(12);
        const passwordHash = await hashPassword(tempPassword);
        const username = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_");

        const user = new User({
          email,
          username,
          passwordHash,
          passwordChangedAt: new Date(),
          mustChangePassword: true,
          tempPasswordExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          roles: ["student"],
          isVerified: true,
          verifiedAt: new Date(),
          isAcceptPrivacy: true,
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
          email,
          status: "created",
          userId: user._id,
          magicLoginUrl,
        });
        
        created++;

        try {
          await sendCampaignMagicLinkEmail({
            userEmail: email,
            magicLoginUrl: magicLoginUrl,
          });
        } catch (emailErr) {
          logger.error(
            `Failed to sent email to this ${email} %s: %o`,
            emailErr,
          );
        }
      } catch (rowErr) {
        logger.error("Failed to create user for email %s: %o", email, rowErr);
        results.push({ email, status: "failed", note: "Internal error" });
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

  await EmailCampaign.findByIdAndUpdate(campaignId, {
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
  const campaign = await EmailCampaign.findById(campaignId).lean();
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

  const lines = ["email,magic_login_url,plan_type,status"];
  for (const row of campaign.results) {
    const url = row.magicLoginUrl ?? "";
    lines.push(`${row.email},${url},${campaign.planType},${row.status}`);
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
