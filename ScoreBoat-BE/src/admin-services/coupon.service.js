import Coupon from "../models/Coupon.js";
import Plan from "../models/plans.js";
import AppError from "../utils/AppError.js";

const createCoupon = async (payload) => {
  const {
    code,
    title,
    description,
    discountType,
    discountValue,
    maxDiscount,
    minPurchase = 0,
    usageLimit,
    startsAt,
    expiresAt,
    applicablePlans = [],
  } = payload;

  // Validate required fields
  if (!code || !title || !discountType || discountValue === undefined) {
    throw new AppError(
      "Missing required fields",
      400,
      "MISSING_REQUIRED_FIELDS",
    );
  }

  // Validate discount type and value
  if (!["PERCENTAGE", "FIXED"].includes(discountType)) {
    throw new AppError("Invalid discount type", 400, "INVALID_DISCOUNT_TYPE");
  }

  if (
    discountType === "PERCENTAGE" &&
    (discountValue < 0 || discountValue > 100)
  ) {
    throw new AppError(
      "Percentage discount must be between 0 and 100",
      400,
      "INVALID_DISCOUNT_VALUE",
    );
  }

  if (discountType === "FIXED" && discountValue < 0) {
    throw new AppError(
      "Fixed discount cannot be negative",
      400,
      "INVALID_DISCOUNT_VALUE",
    );
  }

  // Check if code already exists
  const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (existingCoupon) {
    throw new AppError(
      "Coupon code already exists",
      400,
      "DUPLICATE_COUPON_CODE",
    );
  }

  // Validate applicable plans if provided
  if (applicablePlans.length > 0) {
    const validPlans = await Plan.find({ _id: { $in: applicablePlans } });
    if (validPlans.length !== applicablePlans.length) {
      throw new AppError(
        "One or more plan IDs are invalid",
        400,
        "INVALID_PLAN_IDS",
      );
    }
  }

  // Validate dates
  const now = new Date();
  const startDate = startsAt ? new Date(startsAt) : now;
  const endDate = expiresAt ? new Date(expiresAt) : null;

  if (endDate && startDate >= endDate) {
    throw new AppError(
      "Start date must be before expiry date",
      400,
      "INVALID_DATE_RANGE",
    );
  }

  const coupon = await Coupon.create({
    code: code.toUpperCase(),
    title,
    description,
    discountType,
    discountValue,
    maxDiscount: discountType === "PERCENTAGE" ? maxDiscount : null,
    minPurchase,
    usageLimit,
    startsAt: startDate,
    expiresAt: endDate,
    applicablePlans: applicablePlans.length > 0 ? applicablePlans : null,
    createdBy: payload.createdBy,
  });

  return coupon;
};

const updateCoupon = async (id, payload) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) {
    throw new AppError("Coupon not found", 404, "COUPON_NOT_FOUND");
  }

  const {
    title,
    description,
    discountType,
    discountValue,
    maxDiscount,
    minPurchase,
    usageLimit,
    startsAt,
    expiresAt,
    applicablePlans,
  } = payload;

  // Validate discount type and value if provided
  if (discountType) {
    if (!["PERCENTAGE", "FIXED"].includes(discountType)) {
      throw new AppError("Invalid discount type", 400, "INVALID_DISCOUNT_TYPE");
    }

    if (
      discountType === "PERCENTAGE" &&
      discountValue !== undefined &&
      (discountValue < 0 || discountValue > 100)
    ) {
      throw new AppError(
        "Percentage discount must be between 0 and 100",
        400,
        "INVALID_DISCOUNT_VALUE",
      );
    }

    if (
      discountType === "FIXED" &&
      discountValue !== undefined &&
      discountValue < 0
    ) {
      throw new AppError(
        "Fixed discount cannot be negative",
        400,
        "INVALID_DISCOUNT_VALUE",
      );
    }
  }

  // Validate applicable plans if provided
  if (applicablePlans) {
    const validPlans = await Plan.find({ _id: { $in: applicablePlans } });
    if (validPlans.length !== applicablePlans.length) {
      throw new AppError(
        "One or more plan IDs are invalid",
        400,
        "INVALID_PLAN_IDS",
      );
    }
  }

  // Validate dates if provided
  if (startsAt || expiresAt) {
    const startDate = startsAt ? new Date(startsAt) : coupon.startsAt;
    const endDate = expiresAt ? new Date(expiresAt) : coupon.expiresAt;

    if (endDate && startDate >= endDate) {
      throw new AppError(
        "Start date must be before expiry date",
        400,
        "INVALID_DATE_RANGE",
      );
    }
  }

  // Update fields
  if (title !== undefined) coupon.title = title;
  if (description !== undefined) coupon.description = description;
  if (discountType) coupon.discountType = discountType;
  if (discountValue !== undefined) coupon.discountValue = discountValue;
  if (maxDiscount !== undefined)
    coupon.maxDiscount = discountType === "PERCENTAGE" ? maxDiscount : null;
  if (minPurchase !== undefined) coupon.minPurchase = minPurchase;
  if (usageLimit !== undefined) coupon.usageLimit = usageLimit;
  if (startsAt) coupon.startsAt = new Date(startsAt);
  if (expiresAt) coupon.expiresAt = expiresAt ? new Date(expiresAt) : null;
  if (applicablePlans)
    coupon.applicablePlans =
      applicablePlans.length > 0 ? applicablePlans : null;

  await coupon.save();
  return coupon;
};

const getCouponById = async (id) => {
  const coupon = await Coupon.findById(id)
    .populate("applicablePlans", "code name price")
    .populate("createdBy", "username email");

  if (!coupon) {
    throw new AppError("Coupon not found", 404, "COUPON_NOT_FOUND");
  }

  return coupon;
};

const getAllCoupons = async (queryParams) => {
  const {
    search,
    isActive,
    discountType,
    page = 1,
    limit = 20,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = queryParams;

  const query = {};

  if (search) {
    query.$or = [
      { code: { $regex: search, $options: "i" } },
      { title: { $regex: search, $options: "i" } },
    ];
  }

  if (isActive !== undefined) {
    query.isActive = isActive === "true";
  }

  if (discountType) {
    query.discountType = discountType.toUpperCase();
  }

  const skip = (page - 1) * limit;
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === "desc" ? -1 : 1;

  const [coupons, total] = await Promise.all([
    Coupon.find(query)
      .populate("applicablePlans", "code name price")
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean(),
    Coupon.countDocuments(query),
  ]);

  return {
    coupons,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    },
  };
};

const deleteCoupon = async (id) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) {
    throw new AppError("Coupon not found", 404, "COUPON_NOT_FOUND");
  }

  // Check if coupon has been used
  if (coupon.usedCount > 0) {
    throw new AppError(
      "Cannot delete coupon that has been used",
      400,
      "COUPON_IN_USE",
    );
  }

  await Coupon.findByIdAndDelete(id);
};

const toggleCouponStatus = async (id) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) {
    throw new AppError("Coupon not found", 404, "COUPON_NOT_FOUND");
  }

  coupon.isActive = !coupon.isActive;
  await coupon.save();

  return coupon;
};

export default {
  createCoupon,
  updateCoupon,
  getCouponById,
  getAllCoupons,
  deleteCoupon,
  toggleCouponStatus,
};
