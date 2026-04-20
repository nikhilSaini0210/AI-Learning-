import { schedulerExpiryJob } from "../cron/SubscriptionScheduler/public.js";
import Plan from "../models/plans.js";
import Subscription from "../models/Subscription.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

const createSubscription = async ({
  userId,
  planType,
  startDate,
  customDuration,
  customExams,
}) => {
  const plan = await Plan.findOne({ code: planType, isActive: true });

  if (!plan) {
    throw new AppError("Invalid plan type", 400, "INVALID_PLAN");
  }

  const start = startDate ? new Date(startDate) : new Date();

  const isFree = plan.code === "FREE" && plan.price === 0;

  const expiryDate = isFree
    ? null
    : new Date(start.getTime()).setMonth(
        start.getMonth() + (customDuration || plan.durationMonths),
      );

  const totalExams = isFree ? plan.totalExams : customExams || plan.totalExams;
  const examsPerMonth = isFree ? 0 : plan.examsPerMonth;
  const totalMockTests = isFree ? plan.totalMockTests : plan.totalMockTests;
  const mockTestsPerMonth = isFree ? 0 : plan.mockTestsPerMonth;

  let subscription = await Subscription.findOne({ userId });
  const basePayload = {
    userId,
    planType: plan.code,
    price: plan.price,

    flashCardsPerWeek: plan.flashCardsPerWeek,
    flashCardsUsedThisWeek: 0,

    totalExams,
    examsUsed: 0,
    examsPerMonth,
    examsUsedThisMonth: 0,

    totalMockTests,
    mockTestsUsed: 0,
    mockTestsPerMonth,
    mockTestsUsedThisMonth: 0,

    questionFormats: plan.questionFormats,

    startDate: start,
    expiryDate: expiryDate ? new Date(expiryDate) : null,
    currentMonth: start.getMonth() + 1,
    currentYear: start.getFullYear(),

    isActive: true,
  };

  if (subscription) {
    Object.assign(subscription, basePayload);
  } else {
    subscription = new Subscription(basePayload);
  }

  await subscription.save();

  await User.updateOne(
    { _id: payment.userId },
    { $set: { planType: plan.code } },
  );

  await schedulerExpiryJob(subscription);

  return subscription;
};

const getAllSubscriptions = async ({
  page = 1,
  limit = 20,
  planType,
  isActive,
  expiryStatus,
  search,
  sortBy = "createdAt",
  sortOrder = "desc",
}) => {
  const query = {};

  if (planType) query.planType = planType;
  if (isActive !== undefined) query.isActive = isActive === "true";

  if (expiryStatus === "expired") {
    query.expiryDate = { $lt: new Date() };
    query.isActive = false;
  } else if (expiryStatus === "expiring-week") {
    query.expiryDate = {
      $gte: new Date(),
      $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    };
    query.isActive = true;
  } else if (expiryStatus === "expiring-month") {
    query.expiryDate = {
      $gte: new Date(),
      $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    };
    query.isActive = true;
  }

  const skip = (page - 1) * limit;
  const sort = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

  if (search) {
    const users = await User.find({
      $or: [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    })
      .select("_id")
      .lean();

    const userIds = users.map((u) => u._id);
    query.userId = { $in: userIds };
  }

  let subscriptionsQuery = Subscription.find(query)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .populate("userId", "username email")
    .populate("paymentId", "amount status razorpayPaymentId paidAt");

  const [subscriptions, total] = await Promise.all([
    subscriptionsQuery.lean(),
    Subscription.countDocuments(query),
  ]);

  return {
    subscriptions,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    },
  };
};

const getSubscriptionDetails = async (subscriptionId) => {
  const subscription = await Subscription.findById(subscriptionId)
    .populate("userId", "username email")
    .populate("paymentId")
    .lean();

  if (!subscription) {
    throw new AppError("Subscription not found", 404, "NOT_FOUND");
  }

  const daysRemaining = Math.ceil(
    (new Date(subscription.expiryDate) - new Date()) / (1000 * 60 * 60 * 24),
  );

  const usagePercentage =
    (subscription.examsUsed / subscription.totalExams) * 100;
  const monthlyUsagePercentage =
    (subscription.examsUsedThisMonth / subscription.examsPerMonth) * 100;

  return {
    subscription,
    health: {
      daysRemaining,
      usagePercentage: usagePercentage.toFixed(2),
      monthlyUsagePercentage: monthlyUsagePercentage.toFixed(2),
      isExpiringSoon: daysRemaining <= 7 && daysRemaining > 0,
      isExpired: daysRemaining < 0,
    },
  };
};

const deactivateSubscription = async (subscriptionId) => {
  const subscription = await Subscription.findById(subscriptionId);

  if (!subscription) {
    throw new AppError("Subscription not found", 404, "NOT_FOUND");
  }

  subscription.isActive = false;

  await subscription.save();

  return subscription;
};

const reactivateSubscription = async (subscriptionId) => {
  const subscription = await Subscription.findById(subscriptionId);

  if (!subscription) {
    throw new AppError("Subscription not found", 404, "NOT_FOUND");
  }

  if (new Date(subscription.expiryDate) < new Date()) {
    throw new AppError(
      "Cannot reactivate expired subscription. Please extend first.",
      400,
      "SUBSCRIPTION_EXPIRED",
    );
  }

  subscription.isActive = true;

  await subscription.save();

  return subscription;
};

const exportSubscriptions = async (filters) => {
  const query = {};

  if (filters.planType) query.planType = filters.planType;
  if (filters.isActive !== undefined) query.isActive = filters.isActive;

  const subscriptions = await Subscription.find(query)
    .populate("userId", "username email")
    .populate("paymentId", "amount status paidAt")
    .sort({ createdAt: -1 })
    .lean();

  return subscriptions.map((s) => ({
    "Subscription ID": s._id,
    "User Name": s.userId?.username || "N/A",
    Email: s.userId?.email || "N/A",
    "Plan Type": s.planCode,
    "Total Exams": s.totalExams,
    "Exams Used": s.examsUsed,
    "Exams Remaining": s.examsRemaining,
    "Exams Per Month": s.examsPerMonth,
    "Monthly Used": s.examsUsedThisMonth,
    "Monthly Remaining": s.examsRemainingThisMonth,
    "Start Date": new Date(s.startDate).toLocaleDateString(),
    "Expiry Date": new Date(s.expiryDate).toLocaleDateString(),
    Status: s.isActive ? "Active" : "Inactive",
    "Payment Amount": s.paymentId?.amount || "N/A",
    "Payment Status": s.paymentId?.status || "N/A",
    "Paid At": s.paymentId?.paidAt || "N/A",
  }));
};

export default {
  createSubscription,
  getAllSubscriptions,
  getSubscriptionDetails,
  deactivateSubscription,
  reactivateSubscription,
  exportSubscriptions,
};
