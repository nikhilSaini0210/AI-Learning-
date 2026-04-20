import config from "../config/index.js";
import User from "../models/User.js";
import PromoLoginToken from "../models/PromoLoginToken.js";
import { randomToken, hashToken } from "../utils/hash.js";
import { sendPromoMagicLink } from "../utils/email.js";
import logger from "../utils/logger.js";

const createPromotionalUser = async ({
  email,
  username,
  campaign,
  expiresAt,
  quota,
  importRunId,
  promoNotes,
}) => {
  const normalizedEmail = (email || "").toLowerCase().trim();
  if (!normalizedEmail) throw new Error("Email is required");

  let user = await User.findOne({ email: normalizedEmail });

  const finalQuota = typeof quota === "number" ? quota : config.promo.defaultExamQuota;
  const finalExpires = expiresAt ? new Date(expiresAt) : new Date(Date.now() + config.promo.defaultDurationDays * 24 * 3600 * 1000);

  if (user) {
    // Attach promo data without overwriting critical paid state
    user.isPromotionalUser = true;
    user.promotionalCampaign = campaign || user.promotionalCampaign;
    user.promoExpiresAt = user.promoExpiresAt && user.promoExpiresAt > finalExpires ? user.promoExpiresAt : finalExpires;

    // Only increase quota; don't decrease existing quota
    user.promoExamQuota = Math.max(user.promoExamQuota || 0, finalQuota);
    user.promoNotes = (user.promoNotes || "") + (promoNotes ? `\n${promoNotes}` : "");
    user.promoImportedRunId = importRunId || user.promoImportedRunId;

    await user.save();
    logger.info(`Promotional metadata attached to existing user ${user._id}`);
    return user;
  }

  // Create a minimal promotional user (no password) — login via magic link
  const newUser = await User.create({
    provider: "email",
    email: normalizedEmail,
    username: username || normalizedEmail.split("@")[0],
    isVerified: true,
    verifiedAt: new Date(),
    isAcceptPrivacy: true,
    isPromotionalUser: true,
    promotionalCampaign: campaign,
    promoExpiresAt: finalExpires,
    promoExamQuota: finalQuota,
    promoExamUsed: 0,
    promoNotes: promoNotes || "Imported promotional user",
    promoImportedRunId: importRunId,
  });

  logger.info(`Promotional user created ${newUser._id} for campaign ${campaign}`);

  return newUser;
};

const generatePromoMagicLinkToken = async ({ userId, campaign, expiryMinutes }) => {
  const token = randomToken(config.email.bytes || 40);
  const tokenHash = hashToken(token);
  const ttlMinutes = typeof expiryMinutes === "number" ? expiryMinutes : config.promo.magicLinkExpiryMinutes;

  await PromoLoginToken.deleteMany({ userId, campaign });

  await PromoLoginToken.create({
    userId,
    tokenHash,
    expiresAt: new Date(Date.now() + ttlMinutes * 60 * 1000),
    campaign,
  });

  return { token, expiresInMinutes: ttlMinutes };
};

const verifyPromoToken = async ({ token }) => {
  const tokenHash = hashToken(token);
  const doc = await PromoLoginToken.findOne({ tokenHash }).lean();
  if (!doc) {
    throw new Error("Invalid or expired token");
  }

  const user = await User.findById(doc.userId);
  if (!user) throw new Error("User not found for token");

  // Consume tokens
  await PromoLoginToken.deleteMany({ userId: user._id });

  return { user, campaign: doc.campaign };
};

const sendMagicLinkForUser = async ({ userId, campaign, expiryMinutes }) => {
  const { token, expiresInMinutes } = await generatePromoMagicLinkToken({ userId, campaign, expiryMinutes });
  const user = await User.findById(userId).lean();
  if (!user) throw new Error("User not found");

  await sendPromoMagicLink({
    to: user.email,
    token,
    campaign,
    expiryMinutes: expiresInMinutes,
    supportEmail: config.email.senderEmail,
  });

  return { email: user.email, expiresInMinutes };
};

export default {
  createPromotionalUser,
  generatePromoMagicLinkToken,
  verifyPromoToken,
  sendMagicLinkForUser,
};
