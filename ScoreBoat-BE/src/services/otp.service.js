import config from "../config/index.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { sendLoginOtpMail, sendOtpMail } from "../utils/email.js";
import { ERRORS } from "../utils/errorUtils.js";
import { generateNumericOtp, hashPassword, hashToken } from "../utils/hash.js";
import logger from "../utils/logger.js";
import { formatDateUTC } from "../utils/time.js";
import authService from "./auth.service.js";
import { redisClient } from "./token.service.js";

const PREFIX_OTP = "pwdotp:";
const PREFIX_ATT = "pwdotp:att:";
const PREFIX_RES = "pwdotp:res:";
const PREFIX_RES_TS = "pwdotp:res_ts:";
const PREFIX_VER = "pwdotp:verified:";

const PREFIX_LOGIN_OTP = "pwdlgotp:";
const PREFIX_LOGIN_ATT = "pwdlgotp:att:";
const PREFIX_LOGIN_RES = "pwdlgotp:res:";
const PREFIX_LOGIN_RES_TS = "pwdlgotp:res_ts:";
const PREFIX_LOGIN_VER = "pwdlgotp:verified:";

const getOtpTtl = () => config.otp?.otpExpiry ?? 600;

const createOTP = async ({ type, userId }) => {
  const otp = generateNumericOtp();
  const otpHash = hashToken(otp);
  const ttl = getOtpTtl();

  const isLogin = type === "login";

  const key = isLogin ? PREFIX_LOGIN_OTP + userId : PREFIX_OTP + userId;
  const attKey = isLogin ? PREFIX_LOGIN_ATT + userId : PREFIX_ATT + userId;
  const resKey = isLogin ? PREFIX_LOGIN_RES + userId : PREFIX_RES + userId;
  const resTsKey = isLogin
    ? PREFIX_LOGIN_RES_TS + userId
    : PREFIX_RES_TS + userId;
  const verKey = isLogin ? PREFIX_LOGIN_VER + userId : PREFIX_VER + userId;

  const isVerified = await redisClient.exists(verKey);
  if (isVerified === 1) {
    return {
      success: true,
      message: isLogin
        ? "OTP already verified. Proceed to Profile."
        : "OTP already verified. Proceed to reset password.",
    };
  }

  await redisClient.set(key, otpHash, "EX", ttl);

  await redisClient.del(attKey);

  await redisClient.set(resKey, 1, "EX", ttl);
  await redisClient.set(resTsKey, Date.now(), "EX", ttl);

  await redisClient.del(verKey);

  return {
    success: true,
    otp,
    ttl,
  };
};

const loginWithOtp = async ({ userId, userEmail }) => {
  if (!userId || !userEmail) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  if (!user.isVerified) {
    throw new AppError(
      ERRORS.EMAIL_VERIFICATION_REQUIRED.message,
      ERRORS.EMAIL_VERIFICATION_REQUIRED.status,
      ERRORS.EMAIL_VERIFICATION_REQUIRED.code,
    );
  }

  if (user.isBlocked) {
    if (user.permanentBlockedAt) {
      throw new AppError(
        ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.message,
        ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.status,
        ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.code,
      );
    }
    throw new AppError(
      `${ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.message} ${formatDateUTC(
        user.temporaryBlockedUntil,
      )}`,
      ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.status,
      ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.code,
    );
  }

  if (user.tempPasswordExpiresAt && user.tempPasswordExpiresAt < new Date()) {
    throw new AppError(
      ERRORS.TEMP_PASSWORD_EXPIRED.message,
      ERRORS.TEMP_PASSWORD_EXPIRED.status,
      ERRORS.TEMP_PASSWORD_EXPIRED.code,
    );
  }

  if (user.mustChangePassword) {
    throw new AppError(
      ERRORS.TEMP_PASSWORD_CHANGE_REQUIRED.message,
      ERRORS.TEMP_PASSWORD_CHANGE_REQUIRED.status,
      ERRORS.TEMP_PASSWORD_CHANGE_REQUIRED.code,
    );
  }

  const result = await createOTP({
    type: "login",
    userId,
  });

  try {
    const expiryMinutes = Math.ceil(result.ttl / 60);
    await sendLoginOtpMail({
      to: userEmail,
      otp: result.otp,
      expiryMinutes,
      supportEmail: config.email.senderEmail,
    });
  } catch (err) {
    logger.error("Failed to send OTP email to %s: %o", userEmail, err);
    throw new AppError(
      ERRORS.OTP_EMAIL_SEND_FAILED.message,
      ERRORS.OTP_EMAIL_SEND_FAILED.status,
      ERRORS.OTP_EMAIL_SEND_FAILED.code,
    );
  }

  return {
    success: true,
    ttlSeconds: result.ttl,
  };
};

const createAndSendOtp = async ({ userId, userEmail }) => {
  if (!userId || !userEmail) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  if (!user.isVerified) {
    throw new AppError(
      ERRORS.EMAIL_VERIFICATION_REQUIRED.message,
      ERRORS.EMAIL_VERIFICATION_REQUIRED.status,
      ERRORS.EMAIL_VERIFICATION_REQUIRED.code,
    );
  }

  if (user.isBlocked) {
    if (user.permanentBlockedAt) {
      throw new AppError(
        ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.message,
        ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.status,
        ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.code,
      );
    }
    throw new AppError(
      `${ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.message} ${formatDateUTC(
        user.temporaryBlockedUntil,
      )}`,
      ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.status,
      ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.code,
    );
  }

  if (user.tempPasswordExpiresAt && user.tempPasswordExpiresAt < new Date()) {
    throw new AppError(
      ERRORS.TEMP_PASSWORD_EXPIRED.message,
      ERRORS.TEMP_PASSWORD_EXPIRED.status,
      ERRORS.TEMP_PASSWORD_EXPIRED.code,
    );
  }

  if (user.mustChangePassword) {
    throw new AppError(
      ERRORS.TEMP_PASSWORD_CHANGE_REQUIRED.message,
      ERRORS.TEMP_PASSWORD_CHANGE_REQUIRED.status,
      ERRORS.TEMP_PASSWORD_CHANGE_REQUIRED.code,
    );
  }

  const result = await createOTP({
    type: "resetpass",
    userId,
  });

  try {
    const expiryMinutes = Math.ceil(result.ttl / 60);
    await sendOtpMail({
      to: userEmail,
      otp: result.otp,
      expiryMinutes,
      supportEmail: config.email.senderEmail,
    });
  } catch (err) {
    logger.error("Failed to send OTP email to %s: %o", userEmail, err);
    throw new AppError(
      ERRORS.OTP_EMAIL_SEND_FAILED.message,
      ERRORS.OTP_EMAIL_SEND_FAILED.status,
      ERRORS.OTP_EMAIL_SEND_FAILED.code,
    );
  }

  return {
    success: true,
    ttlSeconds: result.ttl,
  };
};

const verifyOtp = async ({ userId, userEmail, otp, type }) => {
  if (!userId || !userEmail || !otp) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const isLogin = type === "login";

  const key = isLogin ? PREFIX_LOGIN_OTP + userId : PREFIX_OTP + userId;
  const attkry = isLogin ? PREFIX_LOGIN_ATT + userId : PREFIX_ATT + userId;
  const verKey = isLogin ? PREFIX_LOGIN_VER + userId : PREFIX_VER + userId;
  const maxAttemps = config.otp.otpMaxVerifyAttempts ?? 5;

  const alreadyVerified = await redisClient.exists(verKey);
  if (alreadyVerified === 1) {
    return {
      success: true,
      message: isLogin
        ? "OTP already verified. Proceed to profile."
        : "OTP already verified. Proceed to reset password.",
    };
  }

  const storedHash = await redisClient.get(key);

  if (!storedHash) {
    throw new AppError(
      ERRORS.OTP_EXPIRED.message,
      ERRORS.OTP_EXPIRED.status,
      ERRORS.OTP_EXPIRED.code,
    );
  }

  const incomingHash = hashToken(otp);

  if (incomingHash === storedHash) {
    const ttl = getOtpTtl();
    await redisClient.set(verKey, "1", "EX", ttl);
    await redisClient.del(key);
    await redisClient.del(attkry);

    return {
      success: true,
      message: "OTP verified",
    };
  }

  const attempts = await redisClient.incr(attkry);

  const ttlRemaining = await redisClient.ttl(key);
  if (ttlRemaining > 0) {
    await redisClient.expire(attkry, ttlRemaining);
  } else {
    await redisClient.del(attkry);
    throw new AppError(
      ERRORS.OTP_EXPIRED.message,
      ERRORS.OTP_EXPIRED.status,
      ERRORS.OTP_EXPIRED.code,
    );
  }

  if (attempts >= maxAttemps) {
    await redisClient.del(key);
    await redisClient.del(attkry);
    throw new AppError(
      ERRORS.OTP_LIMIT_EXCEEDED.message,
      ERRORS.OTP_LIMIT_EXCEEDED.status,
      ERRORS.OTP_LIMIT_EXCEEDED.code,
    );
  }
  throw new AppError(
    `Invalid OTP. ${maxAttemps - attempts} attempts remaining.`,
    ERRORS.OTP_EXPIRED.status,
    ERRORS.OTP_EXPIRED.code,
  );
};

const resendOtp = async ({ userId, userEmail, type }) => {
  if (!userId || !userEmail) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const isLogin = type === "login";

  const resKey = isLogin ? PREFIX_LOGIN_RES + userId : PREFIX_RES + userId;
  const resTsKey = isLogin
    ? PREFIX_LOGIN_RES_TS + userId
    : PREFIX_RES_TS + userId;
  const verKey = isLogin ? PREFIX_LOGIN_VER + userId : PREFIX_VER + userId;

  const alreadyVerified = await redisClient.exists(verKey);
  if (alreadyVerified === 1) {
    return {
      success: true,
      message: isLogin
        ? "OTP already verified. Proceed to profile."
        : "OTP already verified. Proceed to reset password.",
    };
  }

  const ttl = getOtpTtl();
  const resendLimit = config.otp?.otpResendLimit ?? 5;
  const throttleSeconds = config.otp?.otpResendThrottleSeconds ?? 60;

  const currentCount = parseInt((await redisClient.get(resKey)) || "0", 10);
  const lastTs = parseInt((await redisClient.get(resTsKey)) || "0", 10);
  const now = Date.now();

  if (lastTs && now - lastTs < throttleSeconds * 1000) {
    const waitSec = Math.ceil((throttleSeconds * 1000 - (now - lastTs)) / 1000);
    throw new AppError(
      `Please wait ${waitSec} seconds before requesting another OTP.`,
      ERRORS.OTP_THROTTLE.status,
      ERRORS.OTP_THROTTLE.code,
    );
  }

  if (currentCount >= resendLimit) {
    throw new AppError(
      ERRORS.OTP_RESEND_LIMIT_REACHED.message,
      ERRORS.OTP_RESEND_LIMIT_REACHED.status,
      ERRORS.OTP_RESEND_LIMIT_REACHED.code,
    );
  }

  const otp = generateNumericOtp();
  const otpHash = hashToken(otp);
  const otpKey = isLogin ? PREFIX_LOGIN_OTP + userId : PREFIX_OTP + userId;
  await redisClient.set(otpKey, otpHash, "EX", ttl);

  await redisClient.incr(resKey);
  await redisClient.set(resTsKey, now.toString(), "EX", ttl);
  await redisClient.del(
    isLogin ? PREFIX_LOGIN_ATT + userId : PREFIX_ATT + userId,
  );
  await redisClient.del(
    isLogin ? PREFIX_LOGIN_VER + userId : PREFIX_VER + userId,
  );

  try {
    const expiryMinutes = Math.ceil(ttl / 60);
    isLogin
      ? await sendLoginOtpMail({
          to: userEmail,
          otp,
          expiryMinutes,
          supportEmail: config.email.senderEmail,
        })
      : await sendOtpMail({
          to: userEmail,
          otp,
          expiryMinutes,
          supportEmail: config.email.senderEmail,
        });
  } catch (err) {
    logger.error(
      "Failed to send OTP email on resend to %s: %o",
      userEmail,
      err,
    );
    throw new AppError(
      ERRORS.OTP_EMAIL_SEND_FAILED.message,
      ERRORS.OTP_EMAIL_SEND_FAILED.status,
      ERRORS.OTP_EMAIL_SEND_FAILED.code,
    );
  }

  return {
    success: true,
    ttlSeconds: ttl,
  };
};

const isOtpVerified = async (userId) => {
  const verKey = PREFIX_VER + userId;
  const val = await redisClient.exists(verKey);
  return val === 1;
};

const resetPassword = async ({ userId, newPassword }) => {
  if (!userId || !newPassword) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const verified = await isOtpVerified(userId);

  if (!verified) {
    throw new AppError(
      ERRORS.OTP_VERIFICATION_REQUIRED.message,
      ERRORS.OTP_VERIFICATION_REQUIRED.status,
      ERRORS.OTP_VERIFICATION_REQUIRED.code,
    );
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  const hashed = await hashPassword(newPassword);

  user.passwordHash = hashed;
  user.passwordChangedAt = new Date();
  await user.save();

  try {
    await Promise.all([
      redisClient.del(PREFIX_VER + userId),
      redisClient.del(PREFIX_OTP + userId),
      redisClient.del(PREFIX_ATT + userId),
      redisClient.del(PREFIX_RES + userId),
      redisClient.del(PREFIX_RES_TS + userId),
    ]);
  } catch (err) {
    logger.warn("Error clearing OTP keys for user %s: %o", userId, err);
  }

  try {
    await authService.revokeAllUserSessions(userId);
  } catch (err) {
    logger.warn("Failed to revoke user sessions after password reset: %o", err);
  }

  return {
    success: true,
    message: "Password reset successful",
  };
};

export default {
  createAndSendOtp,
  verifyOtp,
  resetPassword,
  resendOtp,
  loginWithOtp,
};
