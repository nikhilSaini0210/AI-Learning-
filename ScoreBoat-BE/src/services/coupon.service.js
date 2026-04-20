import Coupon from "../models/Coupon.js";
import Plan from "../models/plans.js";
import AppError from "../utils/AppError.js";

const validateAndCalculateDiscount = async ({
  code,
  userId,
  planId = null,
}) => {
  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
  });

  if (!coupon) {
    throw new AppError(
      "Invalid or expired coupon code.",
      400,
      "INVALID_COUPON",
    );
  }

  // Check if coupon is within valid date range
  const now = new Date();
  if (coupon.startsAt > now) {
    throw new AppError("Coupon is not yet active.", 400, "COUPON_NOT_ACTIVE");
  }

  if (coupon.expiresAt && coupon.expiresAt < now) {
    throw new AppError("Coupon has expired", 400, "COUPON_EXPIRED");
  }

  // Check usage limit
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError(
      "This coupon has reached its usage limit.",
      400,
      "COUPON_USAGE_LIMIT_EXCEEDED",
    );
  }

  // Check if user has already used this coupon
  const userUsage = coupon.usageHistory.find(
    (usage) => usage.userId.toString() === userId.toString(),
  );

  if (userUsage) {
    throw new AppError(
      "You have already used this coupon.",
      400,
      "COUPON_ALREADY_USED",
    );
  }

  // Check if coupon is applicable to the selected plan
  if (coupon.applicablePlans && coupon.applicablePlans.length > 0 && planId) {
    const isApplicable = coupon.applicablePlans.some(
      (plan) => plan.toString() === planId.toString(),
    );

    if (!isApplicable) {
      throw new AppError(
        "This coupon is not valid for the selected plan.",
        400,
        "COUPON_NOT_APPLICABLE",
      );
    }
  }

  const plan = await Plan.findById(planId);
  if (!plan) {
    throw new AppError("Plan not found.", 400, "PLAN_NOT_FOUND");
  }

  // Check minimum purchase amount
  if (plan.price < coupon.minPurchase) {
    throw new AppError(
      `Minimum purchase amount of ₹${coupon.minPurchase} required.`,
      400,
      "MINIMUM_PURCHASE_NOT_MET",
    );
  }

  // Calculate discount
  let savings = 0;

  if (coupon.discountType === "PERCENTAGE") {
    savings = Math.round((plan.price * coupon.discountValue) / 100);

    if (coupon.maxDiscount) {
      savings = Math.min(savings, coupon.maxDiscount);
    }
  } else if (coupon.discountType === "FIXED") {
    savings = Math.min(coupon.discountValue, plan.price);
  }

  const finalPrice = Math.max(0, plan.price - savings);

  return {
    couponId: coupon._id.toString(),
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    savings,
    finalPrice,
  };
};

const getAvailableCouponsForUser = async (userId, planId = null) => {
  const now = new Date();

  const query = {
    isActive: true,
    startsAt: { $lte: now },
    $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
  };

  if (planId) {
    query.$or = query.$or || [];
    query.$or.push({
      applicablePlans: { $size: 0 },
    });
    query.$or.push({
      applicablePlans: planId,
    });
  }

  const coupons = await Coupon.find(query)
    .select(
      "code title description discountType discountValue maxDiscount minPurchase expiresAt",
    )
    .sort({ createdAt: -1 })
    .lean();

  const availableCoupons = coupons.filter((coupon) => {
    return !coupon.usageHistory?.some(
      (usage) => usage.userId.toString() === userId.toString(),
    );
  });

  return availableCoupons;
};

const validateCouponForBE = async ({
  promoCode,
  originalPrice,
  planId,
  userId,
}) => {
  const couponDoc = await Coupon.findOne({
    code: promoCode.trim().toUpperCase(),
    isActive: true,
  });

  let savings = 0;
  let amount = originalPrice;

  if (couponDoc) {
    const now = new Date();
    const expired = now < couponDoc.startsAt || now > couponDoc.expiresAt;
    const overLimit =
      couponDoc.usageLimit !== null &&
      couponDoc.usedCount >= couponDoc.usageLimit;
    const alreadyUsed = couponDoc.usageHistory.find(
      (u) => u.userId.toString() === userId.toString(),
    );
    const wrongPlan =
      couponDoc.applicablePlans.length > 0 &&
      !couponDoc.applicablePlans.some(
        (p) => p.toString() === planId.toString(),
      );

    if (
      !expired &&
      !overLimit &&
      !alreadyUsed &&
      !wrongPlan &&
      amount >= couponDoc.minPurchase
    ) {
      if (couponDoc.discountType === "PERCENTAGE") {
        savings = Math.round((amount * couponDoc.discountValue) / 100);
      } else {
        savings = Math.min(couponDoc.discountValue, amount);
      }
      amount = amount - savings;

      return {
        amount,
        savings,
        couponId: couponDoc._id.toString(),
      };
    } else {
      return null;
    }
  }

  return null;
};

const applyCoupon = async ({ couponId, userId, orderId, discountAmount }) => {
  if (couponId && userId && orderId && discountAmount) {
    await Coupon.findByIdAndUpdate(couponId, {
      $inc: { usedCount: 1 },
      $push: {
        usageHistory: {
          userId,
          orderId,
          usedAt: new Date(),
          discountApplied: discountAmount,
        },
      },
    });
  }
};

export default {
  validateAndCalculateDiscount,
  getAvailableCouponsForUser,
  applyCoupon,
  validateCouponForBE,
};
