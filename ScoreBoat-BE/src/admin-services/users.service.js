import scheduler from "../cron/userBlockCleanup/scheduler.js";
import Course from "../models/Course.js";
import Exam from "../models/Exam.js";
import Payment from "../models/Payment.js";
import Subscription from "../models/Subscription.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import {
  sendPermanentUnblockEmail,
  sendTemporaryUnblockEmail,
  sendUserCredentials,
} from "../utils/email.js";
import { generateTemporaryPassword, hashPassword } from "../utils/hash.js";
import logger from "../utils/logger.js";
import cache, { CACHE_KEYS } from "../utils/cacheService.js";

const getAllUsers = async ({ page, limit, search, exam, course, verified, promotional, campaignId }) => {
  const filter = {};

  if (search) {
    filter.$or = [
      { username: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  // if (exam) filter.exam = exam;
  // if (course) filter.course = course;

  if (verified) {
    filter.isVerified = verified === "verified" ? true : false;
  }

  if (promotional) {
    if (promotional === "promotional") filter.isPromotionalUser = true;
    else if (promotional === "non-promotional") filter.isPromotionalUser = { $ne: true };
  }

  if (campaignId) {
    filter["promotion.campaignId"] = campaignId;
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-passwordHash -__v")
      .populate({
        path: "blockedBy",
        select: "username email",
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    users: users,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

const createUser = async ({ email, username }) => {
  const normalizedEmail = (email || "").toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail })
    .select("_id")
    .lean();

  if (existingUser) {
    throw new AppError("Email already in use.", 400, "EMAIL_IN_USE");
  }

  const password = generateTemporaryPassword(12);
  const passwordHash = await hashPassword(password);

  const user = new User({
    email: normalizedEmail,
    username: username.trim(),
    passwordHash,
    passwordChangedAt: new Date(),
    mustChangePassword: true,
    tempPasswordExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    roles: ["student"],
    isVerified: true,
    verifiedAt: new Date(),
    isAcceptPrivacy: true,
  });
  await user.save();

  try {
    await sendUserCredentials({
      to: normalizedEmail,
      pass: password,
      username,
    });
  } catch (err) {
    logger.warn(
      "Failed to send verification email for user %s: %o",
      user._id,
      err,
    );
  }

  return user;
};

const getUserById = async (id) => {
  const user = await User.findById(id)
    .select("-passwordHash -__v")
    .populate({
      path: "blockedBy",
      select: "username email",
    })
    .lean();
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  const subscription = await Subscription.findOne({ userId: id }).lean();
  let payment = null;

  if (subscription?.paymentId) {
    payment = await Payment.findOne({
      _id: subscription.paymentId,
      userId: user._id,
      planType: subscription.planType,
    }).lean();
  }

  return {
    ...user,
    subscription: subscription
      ? {
          ...subscription,
          payment,
        }
      : null,
  };
};

const updateUser = async (id, data) => {
  const { roles, exam, course, username, isVerified } = data;

  const updateData = {};

  if (username?.trim()) {
    updateData.username = username.trim();
  }

  if (Array.isArray(roles) && roles.length > 0) {
    updateData.roles = roles;
  }

  if (typeof isVerified === "boolean") {
    updateData.isVerified = isVerified;
    updateData.verifiedAt = isVerified ? new Date() : null;
  }

  if (course?.trim()) {
    const c = await Course.findOne({ courseId: course });

    if (!c) {
      throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
    }

    updateData.course = {
      courseId: c.courseId,
      title: c.title,
    };
  }

  if (exam?.trim()) {
    const e = await Exam.findOne({ examId: exam });
    if (!e) {
      throw new AppError("Exam not found", 404, "EXAM_NOT_FOUND");
    }

    updateData.exam = {
      examId: e.examId,
      title: e.title,
    };

    updateData.$addToSet = {
      exams: {
        examId: e.examId,
        title: e.title,
      },
    };
  }

  const user = await User.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).select("-passwordHash -__v");

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  await cache.del(CACHE_KEYS.user(id));

  return user;
};

const deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  await Subscription.deleteOne({ userId: id });
  await cache.del(CACHE_KEYS.user(id));
  await cache.del(CACHE_KEYS.subscription(id));
};

const blockUserTemporarily = async ({ userId, days, adminId, reason }) => {
  const dayes = Number(days);

  if (!Number.isFinite(dayes) || dayes <= 0) {
    throw new AppError(
      "Please provide valid days (must be greater than 0)",
      400,
      "INVALID_DAYS",
    );
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (user.roles.includes("admin")) {
    throw new AppError(
      "Cannot block admin users",
      403,
      "ADMIN_BLOCK_FORBIDDEN",
    );
  }

  if (user.permanentBlockedAt) {
    throw new AppError(
      "User is permanently blocked. Unblock permanently first.",
      400,
      "USER_PERMANENTLY_BLOCKED",
    );
  }

  user.temporaryBlockedUntil = new Date(
    Date.now() + dayes * 24 * 60 * 60 * 1000,
  );
  user.blockedBy = adminId;
  if (reason) {
    user.blockReason = reason;
  } else {
    user.blockReason = "No reason provided";
  }
  await user.save();

  await scheduler.scheduleUserUnblock(user._id, user.temporaryBlockedUntil);

  await cache.del(CACHE_KEYS.user(userId));

  return user;
};

const unblockUserTemporarily = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (!user.temporaryBlockedUntil) {
    throw new AppError(
      "User is not temporarily blocked",
      400,
      "USER_NOT_TEMP_BLOCKED",
    );
  }

  await scheduler.cancelScheduledUnblock(user._id);

  const tempPassword = generateTemporaryPassword(12);
  const hashedTempPassword = await hashPassword(tempPassword);

  user.temporaryBlockedUntil = null;
  user.blockReason = null;
  user.blockedBy = null;
  user.passwordHash = hashedTempPassword;
  user.passwordChangedAt = new Date();
  user.tempPasswordExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  user.mustChangePassword = true;
  await user.save();

  try {
    await sendTemporaryUnblockEmail({
      username: user.username,
      email: user.email,
      tempPassword: tempPassword,
    });
    logger.info(`Permanent unblock email sent to ${user.email}`);
  } catch (emailError) {
    logger.error(`Failed to send unblock email to ${user.email}:`, emailError);
  }

  await cache.del(CACHE_KEYS.user(userId));

  return user;
};

const blockUserPermanently = async ({ userId, adminId, reason }) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (user.roles.includes("admin")) {
    throw new AppError(
      "Cannot block admin users",
      403,
      "ADMIN_BLOCK_FORBIDDEN",
    );
  }

  if (user.permanentBlockedAt) {
    throw new AppError(
      "User is already permanently blocked",
      400,
      "USER_ALREADY_PERMANENTLY_BLOCKED",
    );
  }

  await scheduler.cancelScheduledUnblock(user._id);

  user.permanentBlockedAt = new Date();
  user.blockedBy = adminId;
  user.temporaryBlockedUntil = null;
  if (reason) {
    user.blockReason = reason;
  } else {
    user.blockReason = "No reason provided";
  }
  await user.save();

  await cache.del(CACHE_KEYS.user(userId));

  return user;
};

const unblockUserPermanently = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (!user.permanentBlockedAt) {
    throw new AppError(
      "User is not permanently blocked",
      400,
      "USER_NOT_PERMANENTLY_BLOCKED",
    );
  }

  await scheduler.cancelScheduledUnblock(user._id);

  const tempPassword = generateTemporaryPassword(12);
  const hashedTempPassword = await hashPassword(tempPassword);

  user.permanentBlockedAt = null;
  user.temporaryBlockedUntil = null;
  user.blockReason = null;
  user.passwordHash = hashedTempPassword;
  user.passwordChangedAt = new Date();
  user.tempPasswordExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  user.mustChangePassword = true;
  await user.save();

  try {
    await sendPermanentUnblockEmail({
      username: user.username,
      email: user.email,
      tempPassword: tempPassword,
    });
    logger.info(`Permanent unblock email sent to ${user.email}`);
  } catch (emailError) {
    logger.error(`Failed to send unblock email to ${user.email}:`, emailError);
  }

  await cache.del(CACHE_KEYS.user(userId));

  return user;
};

export default {
  getAllUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  blockUserTemporarily,
  unblockUserTemporarily,
  blockUserPermanently,
  unblockUserPermanently,
};
