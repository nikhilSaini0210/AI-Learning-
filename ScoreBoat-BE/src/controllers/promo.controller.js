import PromoCampaign from "../models/PromoCampaign.js";
import User from "../models/User.js";
import Session from "../models/Session.js";
import AppError from "../utils/AppError.js";
import config from "../config/index.js";
import {
  signAccessToken,
  generateRefreshToken,
  refreshTokenExpiryDate,
} from "../services/token.service.js";
import authService from "../services/auth.service.js";

const setRefreshTokenCookie = (res, refreshToken, sessionId) => {
  if (!refreshToken) return;
  const secureFlag = !!(config.cookies.secure || config.env === "production");

  const refreshCookieOptions = {
    httpOnly: true,
    secure: secureFlag,
    sameSite: config.cookies.sameSite || "Lax",
    path: config.cookies.path,
    maxAge: (config.refresh.expiryDays ?? 7) * 24 * 60 * 60 * 1000,
  };

  if (config.cookies.domain) refreshCookieOptions.domain = config.cookies.domain;

  res.cookie(config.cookies.name || "refreshToken", refreshToken, refreshCookieOptions);
  const sessionCookieOptions = {
    httpOnly: false,
    secure: secureFlag,
    sameSite: refreshCookieOptions.sameSite,
    path: "/",
  };
  if (config.cookies.domain) sessionCookieOptions.domain = config.cookies.domain;
  res.cookie("sessionId", sessionId, sessionCookieOptions);
};

const validateCampaign = async (campaignId) => {
  const campaign = await PromoCampaign.findOne({ campaignId }).lean();
  if (!campaign || !campaign.isActive) {
    throw new AppError("Campaign not found or inactive", 404, "CAMPAIGN_NOT_FOUND");
  }
  if (campaign.expiresAt && new Date() > campaign.expiresAt) {
    throw new AppError("Campaign expired", 410, "CAMPAIGN_EXPIRED");
  }
  return campaign;
};

// GET /promo/:campaignId -> returns campaign metadata
const getCampaign = async (req, res, next) => {
  try {
    const { campaignId } = req.params;
    const campaign = await validateCampaign(campaignId);
    res.status(200).json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
};

// POST /promo/claim { campaignId, email }
const claimCampaign = async (req, res, next) => {
  try {
    const { campaignId, email } = req.body;
    if (!campaignId || !email) throw new AppError("campaignId and email required", 400, "VALIDATION_ERROR");

    const campaign = await validateCampaign(campaignId);

    const normalizedEmail = (email || "").toLowerCase().trim();

    let user = await User.findOne({ email: normalizedEmail });

    const now = new Date();

    if (user) {
      // attach promotion
      user.isPromotionalUser = true;
      user.promotionalCampaign = campaignId;
      user.promoExpiresAt = campaign.expiresAt || user.promoExpiresAt;
      user.promoExamQuota = Math.max(user.promoExamQuota || 0, campaign.promoExamQuota || 0);
      user.promoImportedRunId = user.promoImportedRunId || null;
      // new nested fields
      user.account = user.account || {};
      user.account.planType = "PROMO";
      user.promotion = user.promotion || {};
      user.promotion.campaignId = campaignId;
      user.promotion.startsAt = user.promotion.startsAt || now;
      user.promotion.expiresAt = campaign.expiresAt || null;
      user.promotion.isActive = true;

      await user.save();
    } else {
      // create minimal promotional user
      user = await User.create({
        provider: "email",
        email: normalizedEmail,
        username: normalizedEmail.split("@")[0],
        isVerified: true,
        verifiedAt: now,
        isAcceptPrivacy: true,
        isPromotionalUser: true,
        promotionalCampaign: campaignId,
        promoExpiresAt: campaign.expiresAt || null,
        promoExamQuota: campaign.promoExamQuota || 0,
        promoExamUsed: 0,
        promoNotes: "Campaign signup",
        promoImportedRunId: null,
        account: { planType: "PROMO" },
        promotion: {
          campaignId,
          startsAt: now,
          expiresAt: campaign.expiresAt || null,
          isActive: true,
        },
      });
    }

    // Create session + tokens
    const { token: accessToken, jti } = signAccessToken({ sub: user._id.toString(), roles: user.roles });
    const { token: refreshTokenRaw, tokenHash } = await generateRefreshToken();

    const session = await Session.create({
      user: user._id,
      refreshTokenHash: tokenHash,
      deviceInfo: req.get("User-Agent") || "promo",
      jti,
      ip: req.ip,
      expiresAt: refreshTokenExpiryDate(),
    });

    await authService.addLastLogin(user._id);

    setRefreshTokenCookie(res, refreshTokenRaw, session._id.toString());

    return res.status(200).json({
      success: true,
      message: "Promo claimed",
      data: { accessToken, expiresIn: config.jwt.expiry, sessionId: session._id.toString() },
    });
  } catch (err) {
    next(err);
  }
};

// POST /promo/attach (requires auth) body { campaignId }
const attachCampaignToUser = async (req, res, next) => {
  try {
    const { campaignId } = req.body;
    const userId = req.user && (req.user.id || req.user._id);
    if (!userId || !campaignId) throw new AppError("Missing user or campaignId", 400, "VALIDATION_ERROR");

    const campaign = await validateCampaign(campaignId);

    const user = await User.findById(userId);
    if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");

    // prevent re-attaching same campaign
    if (user.promotion && user.promotion.campaignId === campaignId) {
      return res.status(200).json({ success: true, message: "Already attached", data: null });
    }

    user.isPromotionalUser = true;
    user.promotionalCampaign = campaignId;
    user.promoExpiresAt = campaign.expiresAt || user.promoExpiresAt;
    user.promoExamQuota = Math.max(user.promoExamQuota || 0, campaign.promoExamQuota || 0);
    user.account = user.account || {};
    user.account.planType = "PROMO";
    user.promotion = user.promotion || {};
    user.promotion.campaignId = campaignId;
    user.promotion.startsAt = user.promotion.startsAt || new Date();
    user.promotion.expiresAt = campaign.expiresAt || null;
    user.promotion.isActive = true;

    await user.save();

    res.status(200).json({ success: true, message: "Campaign attached" });
  } catch (err) {
    next(err);
  }
};

export default {
  getCampaign,
  claimCampaign,
  attachCampaignToUser,
};
