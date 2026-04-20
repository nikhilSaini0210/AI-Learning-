import config from "../config/index.js";
import Subscription from "../models/Subscription.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { sendEmailOtpVerification } from "../utils/email.js";
import { ERRORS } from "../utils/errorUtils.js";
import { generateNumericOtp, hashPassword, hashToken } from "../utils/hash.js";
import logger from "../utils/logger.js";
import authService from "./auth.service.js";
import paymentService from "./Payment/payment.service.js";
import smsService from "./sms.service.js";
import { redisClient } from "./token.service.js";
import whatsappService from "./whatsapp.service.js";

const me = async ({ userId }) => {
  const user = await User.findById(userId)
    .select(
      [
        "-passwordHash",
        "-provider",
        "-passwordChangedAt",
        "-verifiedAt",
        "-isAcceptPrivacy",
        "-temporaryBlockedUntil",
        "-permanentBlockedAt",
        "-tempPasswordExpiresAt",
        "-mustChangePassword",
        "-lastLogin",
        "-emailVerificationSentAt",
        "-isTempPasswordExpired",
        "-isPermanentlyBlocked",
        "-isBlocked",
        "-isTemporarilyBlocked",
      ].join(" "),
    )
    .lean();

  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  const subscription = await Subscription.findOne({
    userId,
    isActive: true,
  }).lean();

  return {
    user,
    subscription,
  };
};

const changePassword = async ({ userId, newPassword, confirmNewPassword }) => {
  if (!userId || !newPassword || !confirmNewPassword) {
    throw new AppError(
      ERRORS.PASSWORD_CONFIRMATION_REQUIRED.message,
      ERRORS.PASSWORD_CONFIRMATION_REQUIRED.status,
      ERRORS.PASSWORD_CONFIRMATION_REQUIRED.code,
    );
  }

  if (newPassword !== confirmNewPassword) {
    throw new AppError(
      ERRORS.PASSWORD_CONFIRMATION_MISMATCH.message,
      ERRORS.PASSWORD_CONFIRMATION_MISMATCH.status,
      ERRORS.PASSWORD_CONFIRMATION_MISMATCH.code,
    );
  }

  if (newPassword.length < 8) {
    throw new AppError(
      ERRORS.PASSWORD_TOO_SHORT.message,
      ERRORS.PASSWORD_TOO_SHORT.status,
      ERRORS.PASSWORD_TOO_SHORT.code,
    );
  }

  const user = await User.findById(userId).select("+passwordHash");

  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  const passwordHash = await hashPassword(newPassword);
  user.passwordHash = passwordHash;
  user.passwordChangedAt = new Date();
  user.mustChangePassword = false;
  user.tempPasswordExpiresAt = null;

  await user.save();

  try {
    await authService.revokeAllUserSessions(user._id);
  } catch (error) {
    logger.warn("Failed to revoke sessions after password change: %o", error);
  }

  return {
    success: true,
    message: "Password updated successfully",
  };
};

const addCourseAndExam = async ({ userId, course, exam }) => {
  if (!userId || !course?.courseId || !exam?.examId) {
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

  user.course = {
    courseId: course.courseId,
    title: course.title,
  };

  user.exam = {
    examId: exam.examId,
    title: exam.title,
  };

  if (!Array.isArray(user.exams)) {
    user.exams = [];
  }

  const examExists = user.exams.some((e) => e.examId === exam.examId);

  if (!examExists) {
    user.exams.push({
      examId: exam.examId,
      title: exam.title,
    });
  }

  await user.save();

  const subscription = await Subscription.findOne({ userId });
  if (!subscription) {
    await paymentService.createSubscription({ userId, planType: "FREE" });
  }

  return {
    success: true,
    message: "Course and Exam added successfully",
  };
};

const getOtpTtl = () => config.otp?.otpExpiry ?? 600;

const centralisedOtpRequest = async ({
  normalizedOtpKey,
  normalizedAttKey,
  normalizedResKey,
  normalizedResTsKey,
  normalizedVerKey,
  normalizedKey,
}) => {
  const otpKey = normalizedOtpKey + normalizedKey;
  const attkey = normalizedAttKey + normalizedKey;
  const resendKey = normalizedResKey + normalizedKey;
  const resTsKey = normalizedResTsKey + normalizedKey;
  const verKey = normalizedVerKey + normalizedKey;

  const now = Date.now();

  const throttleSeconds = config.otp?.otpResendThrottleSeconds ?? 60;

  const resendLimit = config.otp?.otpResendLimit ?? 5;

  const existingOtp = await redisClient.exists(otpKey);

  if (existingOtp) {
    const lastTs = parseInt((await redisClient.get(resTsKey)) || "0", 10);

    if (lastTs && now - lastTs < throttleSeconds * 1000) {
      const waitSec = Math.ceil(
        (throttleSeconds * 1000 - (now - lastTs)) / 1000,
      );
      throw new AppError(
        `Please wait ${waitSec} seconds before requesting another OTP.`,
        ERRORS.OTP_THROTTLE.status,
        ERRORS.OTP_THROTTLE.code,
      );
    }

    const resendCount = parseInt((await redisClient.get(resendKey)) || "0", 10);

    if (resendCount >= resendLimit) {
      throw new AppError(
        ERRORS.OTP_LIMIT_EXCEEDED.message,
        ERRORS.OTP_LIMIT_EXCEEDED.status,
        ERRORS.OTP_LIMIT_EXCEEDED.code,
      );
    }

    await redisClient.incr(resendKey);
  }

  const otp = generateNumericOtp();
  const otpHash = hashToken(otp);
  const ttl = getOtpTtl();

  await redisClient.set(otpKey, otpHash, "EX", ttl);

  if (!existingOtp) {
    await redisClient.set(resendKey, "1", "EX", ttl);
  } else {
    const ttlRemaining = await redisClient.ttl(otpKey);
    if (ttlRemaining > 0) {
      await redisClient.expire(resendKey, ttlRemaining);
    }
  }

  await redisClient.set(resTsKey, now.toString(), "EX", ttl);

  await redisClient.del(attkey);
  await redisClient.del(verKey);

  return {
    otp,
    expirySeconds: ttl,
    isResend: Boolean(existingOtp),
  };
};

const centralisedOtpVerify = async ({
  otp,
  normalizedOtpKey,
  normalizedAttKey,
  normalizedVerKey,
  normalizedKey,
}) => {
  if (!otp || typeof otp !== "string") {
    throw new AppError(
      ERRORS.OTP_REQUIRED.message,
      ERRORS.OTP_REQUIRED.status,
      ERRORS.OTP_REQUIRED.code,
    );
  }

  const cleanOtp = otp.trim();

  const otpKey = normalizedOtpKey + normalizedKey;
  const attKey = normalizedAttKey + normalizedKey;
  const varKey = normalizedVerKey + normalizedKey;

  const maxAttemps = config.otp.otpMaxVerifyAttempts ?? 5;

  const alreadyVerified = await redisClient.exists(varKey);
  if (alreadyVerified === 1) {
    return {
      success: true,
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

  const otpHash = hashToken(cleanOtp);

  if (otpHash === storedOtpHash) {
    const ttl = getOtpTtl();
    await redisClient.set(varKey, "1", "EX", ttl);
    await redisClient.del(otpKey);
    await redisClient.del(attKey);

    return {
      success: true,
    };
  }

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
      ERRORS.OTP_LIMIT_EXCEEDED.message,
      ERRORS.OTP_LIMIT_EXCEEDED.status,
      ERRORS.OTP_LIMIT_EXCEEDED.code,
    );
  }

  throw new AppError(
    `Invalid OTP or expired. ${maxAttemps - attempts} attempts remaining.`,
    ERRORS.OTP_EXPIRED.status,
    ERRORS.OTP_EXPIRED.code,
  );
};

const PREFIX_EMAIL_VERIFY_OTP = "email:verify:otp:";
const PREFIX_EMAIL_VERIFY_ATT = "email:verify:att:";
const PREFIX_EMAIL_VERIFY_RES = "email:verify:res:";
const PREFIX_EMAIL_VERIFY_RES_TS = "email:verify:res_ts:";
const PREFIX_EMAIL_VERIFY_VER = "email:verify:verified:";

const addUserEmail = async ({ email, userId }) => {
  const existingUser = await User.findOne({
    email,
    _id: { $ne: userId },
  }).lean();

  if (existingUser) {
    throw new AppError(
      ERRORS.EMAIL_IN_USE.message,
      ERRORS.EMAIL_IN_USE.status,
      ERRORS.EMAIL_IN_USE.code,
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

  if (user.email === email && user.isVerified === false) {
    throw new AppError(
      ERRORS.EMAIL_ALREADY_PENDING_VERIFICATION.message,
      ERRORS.EMAIL_ALREADY_PENDING_VERIFICATION.status,
      ERRORS.EMAIL_ALREADY_PENDING_VERIFICATION.code,
    );
  }

  user.email = email;
  user.isVerified = false;
  await user.save();

  const otpResult = await centralisedOtpRequest({
    normalizedOtpKey: PREFIX_EMAIL_VERIFY_OTP,
    normalizedAttKey: PREFIX_EMAIL_VERIFY_ATT,
    normalizedResKey: PREFIX_EMAIL_VERIFY_RES,
    normalizedResTsKey: PREFIX_EMAIL_VERIFY_RES_TS,
    normalizedVerKey: PREFIX_EMAIL_VERIFY_VER,
    normalizedKey: userId.toString(),
  });

  try {
    await sendEmailOtpVerification({
      otp: otpResult.otp,
      userEmail: user.email,
      expiryMinutes: Math.ceil(otpResult.expirySeconds / 60),
    });
  } catch (error) {
    console.error("❌ Email sending failed:", error);

    await redisClient.del(PREFIX_EMAIL_VERIFY_OTP + userId.toString());
  }

  return {
    message:
      "Email added successfully. A verification OTP has been sent to your email.",
    expiryMinutes: Math.ceil(otpResult.expirySeconds / 60),
  };
};

const verifyUserEmail = async ({ otp, userId }) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  if (!user.email) {
    throw new AppError(
      ERRORS.EMAIL_NOT_FOUND_IN_PROFILE.message,
      ERRORS.EMAIL_NOT_FOUND_IN_PROFILE.status,
      ERRORS.EMAIL_NOT_FOUND_IN_PROFILE.code,
    );
  }

  if (user.isVerified) {
    throw new AppError(
      ERRORS.ALREADY_VERIFIED.message,
      ERRORS.ALREADY_VERIFIED.status,
      ERRORS.ALREADY_VERIFIED.code,
    );
  }

  await centralisedOtpVerify({
    otp,
    normalizedOtpKey: PREFIX_EMAIL_VERIFY_OTP,
    normalizedAttKey: PREFIX_EMAIL_VERIFY_ATT,
    normalizedVerKey: PREFIX_EMAIL_VERIFY_VER,
    normalizedKey: userId.toString(),
  });

  user.isVerified = true;
  user.verifiedAt = Date.now();
  await user.save();

  return {
    message: "Email verified successfully",
  };
};

const resendUserEmailOtp = async ({ email, userId }) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  if (!user.email) {
    throw new AppError(
      ERRORS.EMAIL_NOT_FOUND_IN_PROFILE.message,
      ERRORS.EMAIL_NOT_FOUND_IN_PROFILE.status,
      ERRORS.EMAIL_NOT_FOUND_IN_PROFILE.code,
    );
  }

  if (email && user.email !== email.trim().toLowerCase()) {
    throw new AppError(
      ERRORS.PROFILE_EMAIL_MISMATCH.message,
      ERRORS.PROFILE_EMAIL_MISMATCH.status,
      ERRORS.PROFILE_EMAIL_MISMATCH.code,
    );
  }

  if (user.isVerified) {
    throw new AppError(
      ERRORS.ALREADY_VERIFIED.message,
      ERRORS.ALREADY_VERIFIED.status,
      ERRORS.ALREADY_VERIFIED.code,
    );
  }

  const otpResult = await centralisedOtpRequest({
    normalizedOtpKey: PREFIX_EMAIL_VERIFY_OTP,
    normalizedAttKey: PREFIX_EMAIL_VERIFY_ATT,
    normalizedResKey: PREFIX_EMAIL_VERIFY_RES,
    normalizedResTsKey: PREFIX_EMAIL_VERIFY_RES_TS,
    normalizedVerKey: PREFIX_EMAIL_VERIFY_VER,
    normalizedKey: userId.toString(),
  });

  try {
    await sendEmailOtpVerification({
      otp: otpResult.otp,
      userEmail: user.email,
      expiryMinutes: Math.ceil(otpResult.expirySeconds / 60),
    });
  } catch (error) {
    console.error("❌ Email sending failed:", error);

    await redisClient.del(PREFIX_EMAIL_VERIFY_OTP + userId.toString());
  }

  return {
    message: otpResult.isResend
      ? "Verification OTP resent to your email."
      : "Verification OTP sent to your email.",
    expiryMinutes: Math.ceil(otpResult.expirySeconds / 60),
  };
};

const PREFIX_MOBILE_VERIFY_OTP = "mobile:verify:otp:";
const PREFIX_MOBILE_VERIFY_ATT = "mobile:verify:att:";
const PREFIX_MOBILE_VERIFY_RES = "mobile:verify:res:";
const PREFIX_MOBILE_VERIFY_RES_TS = "mobile:verify:res_ts:";
const PREFIX_MOBILE_VERIFY_VER = "mobile:verify:verified:";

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

const addUserMobile = async ({ mobile, mobileCountryCode, userId }) => {
  const normalizedMobile = normalizeMobile(mobile, mobileCountryCode);

  const existingUser = await User.findOne({
    mobile: normalizedMobile,
    mobileCountryCode,
    _id: { $ne: userId },
  }).lean();

  if (existingUser) {
    throw new AppError(
      ERRORS.MOBILE_IN_USE.message,
      ERRORS.MOBILE_IN_USE.status,
      ERRORS.MOBILE_IN_USE.code,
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

  if (user.mobile === normalizedMobile && user.isMobileVerified === false) {
    throw new AppError(
      ERRORS.MOBILE_ALREADY_PENDING_VERIFICATION.message,
      ERRORS.MOBILE_ALREADY_PENDING_VERIFICATION.status,
      ERRORS.MOBILE_ALREADY_PENDING_VERIFICATION.code,
    );
  }

  user.mobile = normalizedMobile;
  user.mobileCountryCode = mobileCountryCode;
  user.isMobileVerified = false;
  await user.save();

  const otpResult = await centralisedOtpRequest({
    normalizedOtpKey: PREFIX_MOBILE_VERIFY_OTP,
    normalizedAttKey: PREFIX_MOBILE_VERIFY_ATT,
    normalizedResKey: PREFIX_MOBILE_VERIFY_RES,
    normalizedResTsKey: PREFIX_MOBILE_VERIFY_RES_TS,
    normalizedVerKey: PREFIX_MOBILE_VERIFY_VER,
    normalizedKey: userId.toString(),
  });

  const phone = fullMobileNumber(normalizedMobile, mobileCountryCode);

  const waRes = await whatsappService.sendWhatsAppOTP({
    mobile: phone,
    otp: otpResult.otp,
    expirySeconds: otpResult.expirySeconds,
  });

  if (!waRes.success) {
    const smsRes = await smsService.sendSMS({
      mobile: normalizedMobile,
      otp: otpResult.otp,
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
      message:
        "Mobile Number added successfully. OTP sent successfully via SMS",
      expiryMinutes: Math.ceil(otpResult.expirySeconds / 60),
    };
  }

  return {
    success: true,
    message:
      "Mobile Number added successfully.  OTP sent successfully via WhatsApp",
    expiryMinutes: Math.ceil(otpResult.expirySeconds / 60),
  };
};

const verifyUserMobile = async ({ otp, userId }) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  if (!user.mobile && !user.mobileCountryCode) {
    throw new AppError(
      ERRORS.MOBILE_NOT_FOUND_IN_PROFILE.message,
      ERRORS.MOBILE_NOT_FOUND_IN_PROFILE.status,
      ERRORS.MOBILE_NOT_FOUND_IN_PROFILE.code,
    );
  }

  if (user.isMobileVerified) {
    throw new AppError(
      ERRORS.MOBILE_ALREADY_VERIFIED.message,
      ERRORS.MOBILE_ALREADY_VERIFIED.status,
      ERRORS.MOBILE_ALREADY_VERIFIED.code,
    );
  }

  await centralisedOtpVerify({
    otp,
    normalizedOtpKey: PREFIX_MOBILE_VERIFY_OTP,
    normalizedAttKey: PREFIX_MOBILE_VERIFY_ATT,
    normalizedVerKey: PREFIX_MOBILE_VERIFY_VER,
    normalizedKey: userId.toString(),
  });

  user.isMobileVerified = true;
  user.mobileVerifiedAt = Date.now();
  await user.save();

  return {
    message: "Mobile number verified successfully",
  };
};

const resendUserMobileOtp = async ({ mobile, userId, mobileCountryCode }) => {
  const user = await User.findById(userId);
  const normalizedMobile = normalizeMobile(mobile, mobileCountryCode);

  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  if (!user.mobile && !user.mobileCountryCode) {
    throw new AppError(
      ERRORS.MOBILE_NOT_FOUND_IN_PROFILE.message,
      ERRORS.MOBILE_NOT_FOUND_IN_PROFILE.status,
      ERRORS.MOBILE_NOT_FOUND_IN_PROFILE.code,
    );
  }

  if (
    mobile &&
    user.mobile !== mobile &&
    mobileCountryCode &&
    mobileCountryCode !== user.mobileCountryCode
  ) {
    throw new AppError(
      ERRORS.PROFILE_MOBILE_MISMATCH.message,
      ERRORS.PROFILE_MOBILE_MISMATCH.status,
      ERRORS.PROFILE_MOBILE_MISMATCH.code,
    );
  }

  if (user.isMobileVerified) {
    throw new AppError(
      ERRORS.MOBILE_ALREADY_VERIFIED.message,
      ERRORS.MOBILE_ALREADY_VERIFIED.status,
      ERRORS.MOBILE_ALREADY_VERIFIED.code,
    );
  }

  const otpResult = await centralisedOtpRequest({
    normalizedOtpKey: PREFIX_MOBILE_VERIFY_OTP,
    normalizedAttKey: PREFIX_MOBILE_VERIFY_ATT,
    normalizedResKey: PREFIX_MOBILE_VERIFY_RES,
    normalizedResTsKey: PREFIX_MOBILE_VERIFY_RES_TS,
    normalizedVerKey: PREFIX_MOBILE_VERIFY_VER,
    normalizedKey: userId.toString(),
  });

  const phone = fullMobileNumber(normalizedMobile, mobileCountryCode);

  const waRes = await whatsappService.sendWhatsAppOTP({
    mobile: phone,
    otp: otpResult.otp,
    expirySeconds: otpResult.expirySeconds,
  });

  if (!waRes.success) {
    const smsRes = await smsService.sendSMS({
      mobile: normalizedMobile,
      otp: otpResult.otp,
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
      expiryMinutes: Math.ceil(otpResult.expirySeconds / 60),
    };
  }

  return {
    message: otpResult.isResend
      ? "Verification OTP resent to your mobile."
      : "Verification OTP sent to your mobile.",
    expiryMinutes: Math.ceil(otpResult.expirySeconds / 60),
  };
};

export default {
  me,
  changePassword,
  addCourseAndExam,
  addUserEmail,
  verifyUserEmail,
  resendUserEmailOtp,
  addUserMobile,
  verifyUserMobile,
  resendUserMobileOtp,
};
