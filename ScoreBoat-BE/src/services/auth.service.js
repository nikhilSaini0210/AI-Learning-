import config from "../config/index.js";
import EmailVerificationToken from "../models/EmailVerificationToken.js";
import Session from "../models/Session.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { sendVerificationEmail } from "../utils/email.js";
import { ERRORS } from "../utils/errorUtils.js";
import { generateNumericOtp, hashToken, randomToken } from "../utils/hash.js";
import logger from "../utils/logger.js";
import { formatDateUTC } from "../utils/time.js";
import otpService from "./otp.service.js";
import smsService from "./sms.service.js";
import {
  blockAccessToken,
  generateRefreshToken,
  getTokenReaminingTTLSecondsFromJwt,
  redisClient,
  refreshTokenExpiryDate,
  signAccessToken,
} from "./token.service.js";
import whatsappService from "./whatsapp.service.js";

const createEmailVerificationToken = async (userId) => {
  const token = randomToken(config.email.bytes);
  const tokenHash = hashToken(token);

  await EmailVerificationToken.deleteMany({ userId });

  await EmailVerificationToken.create({
    userId,
    tokenHash,
    expiresAt: new Date(Date.now() + config.email.expiry * 60 * 1000),
  });

  return token;
};

const incrementFailedLoginAttempts = async (email) => {
  if (!email) {
    return 0;
  }
  const key = `login:fail:${email}`;
  const attempts = await redisClient.incr(key);

  if (attempts === 1) {
    await redisClient.expire(key, config.loginLockout.expireSeconds);
  }

  if (attempts >= config.loginLockout.maxAttempts) {
    await redisClient.set(
      `login:locked:${email}`,
      "1",
      "EX",
      config.loginLockout.expireSeconds,
    );
  }

  return attempts;
};

const isAccountLocked = async (email) => {
  if (!email) {
    return false;
  }
  const locked = await redisClient.exists(`login:locked:${email}`);
  return locked === 1;
};

const addLastLogin = async (userId) => {
  await User.findByIdAndUpdate(userId, {
    lastLogin: new Date(),
  });
};

const createAllTokensAndSessions = async ({ user, deviceInfo, ip }) => {
  const { token: accessToken, jti } = signAccessToken({
    sub: user._id.toString(),
    roles: user.roles,
  });

  const { token: refreshTokenRaw, tokenHash } = await generateRefreshToken();

  const session = await Session.create({
    user: user._id,
    refreshTokenHash: tokenHash,
    deviceInfo,
    jti,
    ip,
    expiresAt: refreshTokenExpiryDate(),
  });

  logger.info(`User ${user._id} logged in, session ${session._id}`);

  await addLastLogin(user._id);

  return {
    accessToken,
    refreshTokenRaw,
    session,
  };
};

const checkBlockUser = async ({ user }) => {
  if (user.permanentBlockedAt) {
    throw new AppError(
      ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.message,
      ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.status,
      ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.code,
    );
  }

  if (user.temporaryBlockedUntil && user.temporaryBlockedUntil > new Date()) {
    const timeRemaining = Math.ceil(
      (user.temporaryBlockedUntil - new Date()) / 1000 / 60,
    );
    const hours = Math.floor(timeRemaining / 60);
    const minutes = timeRemaining % 60;
    throw new AppError(
      `${ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.message} ${hours}h ${minutes}m`,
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
};

const register = async ({
  email,
  password,
  username,
  isAcceptPrivacy,
  deviceInfo,
  ip,
}) => {
  if (!isAcceptPrivacy) {
    throw new AppError(
      ERRORS.PRIVACY_NOT_ACCEPTED.message,
      ERRORS.PRIVACY_NOT_ACCEPTED.status,
      ERRORS.PRIVACY_NOT_ACCEPTED.code,
    );
  }

  const normalizedEmail = (email || "").toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail }).lean();

  if (existingUser) {
    throw new AppError(
      ERRORS.EMAIL_IN_USE.message,
      ERRORS.EMAIL_IN_USE.status,
      ERRORS.EMAIL_IN_USE.code,
    );
  }

  let user;
  try {
    user = await User.createWithPassword({
      email: normalizedEmail,
      password,
      username,
      isAcceptPrivacy,
    });
  } catch (err) {
    if (err?.code === 11000 || err?.code === 11001) {
      throw new AppError(
        ERRORS.EMAIL_IN_USE.message,
        ERRORS.EMAIL_IN_USE.status,
        ERRORS.EMAIL_IN_USE.code,
      );
    }
    throw err;
  }

  try {
    const rawToken = await createEmailVerificationToken(user._id);

    await sendVerificationEmail(user.email, rawToken);
    user.emailVerificationSentAt = new Date();
    await user.save();
  } catch (err) {
    logger.warn(
      "Failed to send verification email for user %s: %o",
      user._id,
      err,
    );
  }

  const result = await createAllTokensAndSessions({ user, ip, deviceInfo });

  return {
    accessToken: result.accessToken,
    refreshToken: result.refreshTokenRaw,
    expiresIn: config.jwt.expiry,
    sessionId: result.session._id.toString(),
  };
};

const login = async ({ email, password, deviceInfo, ip }) => {
  const normalizedEmail = (email || "").toLowerCase().trim();

  if (await isAccountLocked(normalizedEmail)) {
    throw new AppError(
      ERRORS.ACCOUNT_LOCKED.message,
      ERRORS.ACCOUNT_LOCKED.status,
      ERRORS.ACCOUNT_LOCKED.code,
    );
  }

  const user = await User.findOne({ email: normalizedEmail })
    .select("+passwordHash")
    .populate("blockedBy", "username email");

  if (!user) {
    await incrementFailedLoginAttempts(normalizedEmail);
    throw new AppError(
      ERRORS.INVALID_CREDENTIALS.message,
      ERRORS.INVALID_CREDENTIALS.status,
      ERRORS.INVALID_CREDENTIALS.code,
    );
  }

  await checkBlockUser({ user });

  if (!user.passwordHash) {
    await incrementFailedLoginAttempts(normalizedEmail);
    throw new AppError(
      ERRORS.INVALID_CREDENTIALS.message,
      ERRORS.INVALID_CREDENTIALS.status,
      ERRORS.INVALID_CREDENTIALS.code,
    );
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    await incrementFailedLoginAttempts(normalizedEmail);
    throw new AppError(
      ERRORS.INVALID_CREDENTIALS.message,
      ERRORS.INVALID_CREDENTIALS.status,
      ERRORS.INVALID_CREDENTIALS.code,
    );
  }

  await redisClient.del(`login:fail:${normalizedEmail}`);
  await redisClient.del(`login:locked:${normalizedEmail}`);

  const result = await createAllTokensAndSessions({ user, ip, deviceInfo });

  await user.save({ validateBeforeSave: false });

  return {
    accessToken: result.accessToken,
    refreshToken: result.refreshTokenRaw,
    expiresIn: config.jwt.expiry,
    sessionId: result.session._id.toString(),
    message: user.mustChangePassword
      ? `User logged in successfully. Please change your temporary password immediately. Expires in ${formatDateUTC(
          user.tempPasswordExpiresAt,
        )}`
      : "User logged in successfully.",
  };
};

const loginWithOtpVerify = async ({ email, otp, deviceInfo, ip }) => {
  const normalizedEmail = (email || "").toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    throw new AppError(
      ERRORS.INVALID_OTP.message,
      ERRORS.INVALID_OTP.status,
      ERRORS.INVALID_OTP.code,
    );
  }

  if (await isAccountLocked(normalizedEmail)) {
    throw new AppError(
      ERRORS.ACCOUNT_LOCKED.message,
      ERRORS.ACCOUNT_LOCKED.status,
      ERRORS.ACCOUNT_LOCKED.code,
    );
  }

  await checkBlockUser({ user });

  const result = await otpService.verifyOtp({
    userId: user._id.toString(),
    userEmail: normalizedEmail,
    otp,
    type: "login",
  });

  if (!result.success) {
    await incrementFailedLoginAttempts(normalizedEmail);
    throw new AppError(
      ERRORS.INVALID_OTP.message,
      ERRORS.INVALID_OTP.status,
      ERRORS.INVALID_OTP.code,
    );
  }

  await redisClient.del(`login:fail:${normalizedEmail}`);
  await redisClient.del(`login:locked:${normalizedEmail}`);

  if (!user.isVerified) {
    user.isVerified = true;
    user.verifiedAt = new Date();
    await user.save();
    await EmailVerificationToken.deleteMany({ userId: user._id });
  }

  const response = await createAllTokensAndSessions({ user, ip, deviceInfo });

  return {
    accessToken: response.accessToken,
    refreshToken: response.refreshTokenRaw,
    expiresIn: config.jwt.expiry,
    sessionId: response.session._id.toString(),
  };
};

const refresh = async ({ refreshTokenRaw, sessionId, ip, deviceInfo }) => {
  if (!refreshTokenRaw || !sessionId) {
    throw new AppError(
      ERRORS.INVALID_TOKEN.message,
      ERRORS.INVALID_TOKEN.status,
      ERRORS.INVALID_TOKEN.code,
    );
  }

  const session = await Session.findById(sessionId);

  if (!session) {
    throw new AppError(
      ERRORS.INVALID_TOKEN.message,
      ERRORS.INVALID_TOKEN.status,
      ERRORS.INVALID_TOKEN.code,
    );
  }

  if (session.revoked) {
    if (session.user) {
      await revokeAllUserSessions(session.user);
    }
    throw new AppError(
      ERRORS.TOKEN_REVOKED.message,
      ERRORS.TOKEN_REVOKED.status,
      ERRORS.TOKEN_REVOKED.code,
    );
  }

  const incomingHash = hashToken(refreshTokenRaw);
  if (incomingHash !== session.refreshTokenHash) {
    await revokeAllUserSessions(session.user);
    throw new AppError(
      ERRORS.TOKEN_REUSE_DETECTED.message,
      ERRORS.TOKEN_REUSE_DETECTED.status,
      ERRORS.TOKEN_REUSE_DETECTED.code,
    );
  }
  const { token: newRefreshRaw, tokenHash: newHash } =
    await generateRefreshToken();

  session.refreshTokenHash = newHash;
  session.ip = ip || session.ip;
  session.deviceInfo = deviceInfo || session.deviceInfo;
  session.expiresAt = refreshTokenExpiryDate();

  const user = await User.findById(session.user).select("roles").lean();

  const { token: accessToken, jti } = signAccessToken({
    sub: session.user.toString(),
    roles: user?.roles,
  });

  session.jti = jti;

  await session.save();

  logger.info(`Session ${session._id} refreshed.`);

  return {
    accessToken,
    refreshToken: newRefreshRaw,
    expiresIn: config.jwt.expiry,
    sessionId: session._id.toString(),
  };
};

const logout = async ({ sessionId, accessJti, accessToken }) => {
  const session = await Session.findById(sessionId);

  if (session) {
    session.revoked = true;
    await session.save();

    logger.info(`Session ${session._id} revoked on logout.`);
  }

  if (accessToken && accessJti) {
    const ttl = getTokenReaminingTTLSecondsFromJwt(accessToken);

    const effectiveTtl = typeof ttl === "number" && ttl > 0 ? ttl : 60;

    await blockAccessToken(accessJti, effectiveTtl);

    logger.info(`Access token with jti ${accessJti} blocked on logout.`);
  }

  return true;
};

const revokeAllUserSessions = async (userId) => {
  await Session.updateMany({ user: userId }, { $set: { revoked: true } });
  await Session.deleteMany({ user: userId });
};

const verifyEmail = async ({ token, ip, deviceInfo }) => {
  const tokenHash = hashToken(token);

  const exists = await EmailVerificationToken.findOne({ tokenHash }).lean();

  if (!exists) {
    throw new AppError(
      ERRORS.INVALID_TOKEN.message,
      ERRORS.INVALID_TOKEN.status,
      ERRORS.INVALID_TOKEN.code,
    );
  }

  const user = await User.findById(exists.userId);

  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  if (user.isVerified) {
    await EmailVerificationToken.deleteMany({ userId: user._id });
    throw new AppError(
      ERRORS.ALREADY_VERIFIED.message,
      ERRORS.ALREADY_VERIFIED.status,
      ERRORS.ALREADY_VERIFIED.code,
    );
  }

  user.isVerified = true;
  user.verifiedAt = new Date();

  await user.save();

  await EmailVerificationToken.deleteMany({ userId: user._id });

  const { token: accessToken, jti } = signAccessToken({
    sub: user._id.toString(),
    roles: user.roles,
  });

  const { token: refreshTokenRaw, tokenHash: th } =
    await generateRefreshToken();

  const session = await Session.create({
    user: user._id,
    refreshTokenHash: th,
    deviceInfo,
    jti,
    ip,
    expiresAt: refreshTokenExpiryDate(),
  });

  logger.info(`User ${user._id} logged in, session ${session._id}`);

  await addLastLogin(user._id);

  return {
    user,
    accessToken,
    refreshToken: refreshTokenRaw,
    expiresIn: config.jwt.expiry,
    sessionId: session._id.toString(),
  };
};

const resendVerificationEmail = async ({ email }) => {
  const normalizedEmail = (email || "").toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    return {
      message: "If an account exists, a verification email has been sent.",
    };
  }

  if (user.isVerified) {
    return {
      message: "Email already verified.",
    };
  }

  const rawToken = await createEmailVerificationToken(user._id);

  try {
    await sendVerificationEmail(user.email, rawToken);

    user.emailVerificationSentAt = new Date();
    await user.save();
    logger.info(`Verification email resent to ${user.email}`);
  } catch (error) {
    logger.error("Failed to send verification email: %o", error);
    throw new AppError(
      ERRORS.EMAIL_SEND_FAILED.message,
      ERRORS.EMAIL_SEND_FAILED.status,
      ERRORS.EMAIL_SEND_FAILED.code,
    );
  }

  return {
    message: "If an account exists, a verification email has been sent.",
  };
};

// MOBILE LOGIN

const PREFIX_MOBILE_LOGIN_OTP = "mobile:login:otp:";
const PREFIX_MOBILE_LOGIN_ATT = "mobile:login:att:";
const PREFIX_MOBILE_LOGIN_RES = "mobile:login:res:";
const PREFIX_MOBILE_LOGIN_RES_TS = "mobile:login:res_ts:";
const PREFIX_MOBILE_LOGIN_VER = "mobile:login:verified:";

const getOtpTtl = () => config.otp?.otpExpiry ?? 600;

const normalizeMobile = (mobile, countryCode = "+91") => {
  if (!mobile || typeof mobile !== "string") {
    throw new AppError(
      ERRORS.MOBILE_REQUIRED.message,
      ERRORS.MOBILE_REQUIRED.status,
      ERRORS.MOBILE_REQUIRED.code,
    );
  }

  let cleaned = mobile.replace(/\D/g, "");

  const countryDigits = countryCode.replace(/\D/g, "");

  if (cleaned.startsWith(countryDigits)) {
    cleaned = cleaned.substring(countryDigits.length);
  }

  if (cleaned.startsWith("0")) {
    cleaned = cleaned.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    throw new AppError(
      ERRORS.INVALID_MOBILE.message,
      ERRORS.INVALID_MOBILE.status,
      ERRORS.INVALID_MOBILE.code,
    );
  }

  return cleaned;
};

const fullMobileNumber = (mobile, countryCode) => {
  const fullMobile = countryCode + mobile;
  // const fullMobile = countryCode.replace("+", "") + mobile;
  return fullMobile;
};

const isMobileLoginLocked = async (mobile) => {
  const key = `mobile:login:locked:${mobile}`;
  const locked = await redisClient.exists(key);
  return locked === 1;
};

const incrementFailedMobileAttempts = async (mobile) => {
  const key = `mobile:login:fail:${mobile}`;
  const attempts = await redisClient.incr(key);

  if (attempts === 1) {
    await redisClient.expire(key, config.loginLockout.expireSeconds);
  }

  if (attempts >= config.loginLockout.maxAttempts) {
    await redisClient.set(
      `mobile:login:locked:${mobile}`,
      "1",
      "EX",
      config.loginLockout.expireSeconds,
    );
  }

  return attempts;
};

const registerWithMobile = async ({
  mobile,
  mobileCountryCode = "+91",
  username,
  isAcceptPrivacy,
}) => {
  if (!isAcceptPrivacy) {
    throw new AppError(
      ERRORS.PRIVACY_NOT_ACCEPTED.message,
      ERRORS.PRIVACY_NOT_ACCEPTED.status,
      ERRORS.PRIVACY_NOT_ACCEPTED.code,
    );
  }

  const normalizedMobile = normalizeMobile(mobile, mobileCountryCode);

  const existingUser = await User.findOne({
    mobile: normalizedMobile,
    mobileCountryCode,
  }).lean();

  if (existingUser) {
    throw new AppError(
      ERRORS.MOBILE_IN_USE.message,
      ERRORS.MOBILE_IN_USE.status,
      ERRORS.MOBILE_IN_USE.code,
    );
  }

  const user = await User.create({
    mobile: normalizedMobile,
    mobileCountryCode,
    username: username.trim(),
    provider: "mobile",
    isAcceptPrivacy: true,
    isMobileVerified: false,
  });

  let response;

  try {
    response = await requestMobileLoginOtp({ mobile, mobileCountryCode });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }

  return {
    success: true,
    user,
    message: response.success
      ? `Registration successfully. ${response.message}.`
      : "Registration successfully.",
  };
};

const requestMobileLoginOtp = async ({ mobile, mobileCountryCode }) => {
  const normalizedMobile = normalizeMobile(mobile, mobileCountryCode);

  if (await isMobileLoginLocked(normalizedMobile)) {
    throw new AppError(
      ERRORS.MOBILE_LOCKED.message,
      ERRORS.MOBILE_LOCKED.status,
      ERRORS.MOBILE_LOCKED.code,
    );
  }

  const user = await User.findOne({
    mobile: normalizedMobile,
    mobileCountryCode,
  }).lean();

  if (!user) {
    throw new AppError(
      ERRORS.MOBILE_NOT_FOUND.message,
      ERRORS.MOBILE_NOT_FOUND.status,
      ERRORS.MOBILE_NOT_FOUND.code,
    );
  }

  await checkBlockUser({ user });

  const resendKey = PREFIX_MOBILE_LOGIN_RES + normalizedMobile;
  const resTsKey = PREFIX_MOBILE_LOGIN_RES_TS + normalizedMobile;

  const resendCount = await redisClient.get(resendKey);
  const lastTs = parseInt((await redisClient.get(resTsKey)) || "0", 10);
  const now = Date.now();

  const throttleSeconds = config.otp?.otpResendThrottleSeconds ?? 60;

  if (lastTs && now - lastTs < throttleSeconds * 1000) {
    const waitSec = Math.ceil((throttleSeconds * 1000 - (now - lastTs)) / 1000);
    throw new AppError(
      `Please wait ${waitSec} seconds before requesting another OTP.`,
      ERRORS.OTP_THROTTLE.status,
      ERRORS.OTP_THROTTLE.code,
    );
  }

  if (resendCount && parseInt(resendCount) >= config.otp.otpResendLimit) {
    throw new AppError(
      ERRORS.OTP_LIMIT_EXCEEDED.message,
      ERRORS.OTP_LIMIT_EXCEEDED.status,
      ERRORS.OTP_LIMIT_EXCEEDED.code,
    );
  }

  const otp = generateNumericOtp();
  const otpHash = hashToken(otp);
  const ttl = getOtpTtl();

  // Store OTP in Redis
  const otpKey = PREFIX_MOBILE_LOGIN_OTP + normalizedMobile;
  await redisClient.set(otpKey, otpHash, "EX", ttl);

  // Increment resend counter
  if (resendCount) {
    await redisClient.incr(resendKey);
  } else {
    await redisClient.set(resendKey, "1", "EX", ttl);
  }

  await redisClient.set(resTsKey, now.toString(), "EX", ttl);

  const attkey = PREFIX_MOBILE_LOGIN_ATT + normalizedMobile;
  const verKey = PREFIX_MOBILE_LOGIN_VER + normalizedMobile;

  await redisClient.del(attkey);
  await redisClient.del(verKey);

  const phone = fullMobileNumber(normalizedMobile, mobileCountryCode);

  const waRes = await whatsappService.sendWhatsAppOTP({
    mobile: phone,
    otp,
    expirySeconds: ttl,
  });

  if (!waRes.success) {
    const smsRes = await smsService.sendSMS({
      mobile: normalizedMobile,
      otp: otp,
    });

    if (!smsRes) {
      throw new AppError(
        ERRORS.OTP_DELIVERY_FAILED.message,
        ERRORS.OTP_DELIVERY_FAILED.status,
        ERRORS.OTP_DELIVERY_FAILED.code,
      );
    }

    return {
      success: true,
      message: "OTP sent successfully via SMS",
      expirySeconds: ttl,
    };
  }

  return {
    success: true,
    message: "OTP sent successfully via WhatsApp",
    expirySeconds: ttl,
  };
};

const verifyMobileLoginOtp = async ({
  mobile,
  mobileCountryCode = "+91",
  otp,
  deviceInfo,
  ip,
}) => {
  const normalizedMobile = normalizeMobile(mobile, mobileCountryCode);

  if (await isMobileLoginLocked(normalizedMobile)) {
    throw new AppError(
      ERRORS.ACCOUNT_LOCKED.message,
      ERRORS.ACCOUNT_LOCKED.status,
      ERRORS.ACCOUNT_LOCKED.code,
    );
  }

  const otpKey = PREFIX_MOBILE_LOGIN_OTP + normalizedMobile;
  const attKey = PREFIX_MOBILE_LOGIN_ATT + normalizedMobile;
  const varKey = PREFIX_MOBILE_LOGIN_VER + normalizedMobile;

  const maxAttemps = config.otp.otpMaxVerifyAttempts ?? 5;

  const alreadyVerified = await redisClient.exists(varKey);
  if (alreadyVerified === 1) {
    return {
      success: true,
      message: "OTP already verified.",
    };
  }

  const storedOtpHash = await redisClient.get(otpKey);

  if (!storedOtpHash) {
    throw new AppError(
      ERRORS.OTP_EXPIRED.message,
      ERRORS.OTP_EXPIRED.status,
      ERRORS.OTP_EXPIRED.code,
    );
  }

  const otpHash = hashToken(otp);
  if (otpHash !== storedOtpHash) {
    await incrementFailedMobileAttempts(normalizedMobile);

    const attempts = await redisClient.incr(attKey);
    const ttlRemaining = await redisClient.ttl(otpKey);
    if (ttlRemaining > 0) {
      await redisClient.expire(attKey, ttlRemaining);
    } else {
      await redisClient.del(attKey);
      throw new AppError(
        ERRORS.OTP_EXPIRED.message,
        ERRORS.OTP_EXPIRED.status,
        ERRORS.OTP_EXPIRED.code,
      );
    }

    if (attempts >= maxAttemps) {
      await redisClient.del(otpKey);
      await redisClient.del(attKey);
      throw new AppError(
        ERRORS.MAX_ATTEMPTS_EXCEEDED.message,
        ERRORS.MAX_ATTEMPTS_EXCEEDED.status,
        ERRORS.MAX_ATTEMPTS_EXCEEDED.code,
      );
    }

    throw new AppError(
      `Invalid OTP or expired. ${maxAttemps - attempts} attempts remaining.`,
      ERRORS.INVALID_OTP.status,
      ERRORS.INVALID_OTP.code,
    );
  }

  const user = await User.findOne({ mobile: normalizedMobile });
  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  const ttl = getOtpTtl();
  await redisClient.set(varKey, "1", "EX", ttl);
  await redisClient.del(otpKey);
  await redisClient.del(attKey);
  await redisClient.del(`mobile:login:fail:${normalizedMobile}`);
  await redisClient.del(`mobile:login:locked:${normalizedMobile}`);

  if (!user.isMobileVerified) {
    user.isMobileVerified = true;
    user.mobileVerifiedAt = new Date();
    await user.save();
  }

  const response = await createAllTokensAndSessions({ user, ip, deviceInfo });

  return {
    accessToken: response.accessToken,
    refreshToken: response.refreshTokenRaw,
    expiresIn: config.jwt.expiry,
    sessionId: response.session._id.toString(),
    message: "User logged in successfully.",
  };
};

export default {
  register,
  login,
  refresh,
  logout,
  revokeAllUserSessions,
  verifyEmail,
  resendVerificationEmail,
  loginWithOtpVerify,
  addLastLogin,
  registerWithMobile,
  requestMobileLoginOtp,
  verifyMobileLoginOtp,
};
