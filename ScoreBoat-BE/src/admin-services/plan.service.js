import { validatePlanPayload } from "../admin-validations/plan.validation.js";
import Plan from "../models/plans.js";
import AppError from "../utils/AppError.js";
import cache, { CACHE_KEYS } from "../utils/cacheService.js";

const createPlan = async (payload) => {
  validatePlanPayload(payload);

  const exists = await Plan.findOne({
    code: payload.code.toUpperCase(),
  });

  if (exists) {
    throw new AppError("Plan code already exists", 400, "DUPLICATE_PLAN_CODE");
  }

  const plan = await Plan.create(payload);

  await cache.del(CACHE_KEYS.plans());

  return plan;
};

const getAllPlans = async (queryParams) => {
  const {
    search,
    isActive,
    priceType,
    page = 1,
    limit = 20,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = queryParams;

  const query = {};

  if (search) {
    query.$or = [
      { code: { $regex: search, $options: "i" } },
      { name: { $regex: search, $options: "i" } },
    ];
  }

  if (isActive !== undefined) {
    query.isActive = isActive === "true";
  }

  if (priceType === "FREE") {
    query.price = 0;
  }

  if (priceType === "PAID") {
    query.price = { $gt: 0 };
  }

  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const skip = (page - 1) * limit;
  const [plans, total] = await Promise.all([
    Plan.find(query).sort(sort).skip(skip).limit(limit),
    Plan.countDocuments(query),
  ]);

  return {
    plans,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

const getPlanById = async (planId) => {
  const plan = await Plan.findById(planId);

  if (!plan) {
    throw new AppError("Plan not found", 404, "PLAN_NOT_FOUND");
  }

  return plan;
};

const updatePlan = async (planId, payload) => {
  validatePlanPayload(payload, true);
  if (payload.code) {
    const existing = await Plan.findOne({
      code: payload.code.toUpperCase(),
      _id: { $ne: planId },
    });

    if (existing) {
      throw new AppError(
        "Plan code already exists",
        400,
        "DUPLICATE_PLAN_CODE",
      );
    }
  }

  const plan = await Plan.findByIdAndUpdate(planId, payload, {
    new: true,
    runValidators: true,
  });

  if (!plan) {
    throw new AppError("Plan not found", 404, "PLAN_NOT_FOUND");
  }

  await cache.del(CACHE_KEYS.plans());

  return plan;
};

const deletePlan = async (planId) => {
  const plan = await Plan.findById(planId);
  if (!plan) {
    throw new AppError("Plan not found", 404, "PLAN_NOT_FOUND");
  }

  if (plan.code === "FREE") {
    throw new AppError(
      "Free plan cannot be deleted",
      400,
      "CANNOT_DELETE_FREE_PLAN",
    );
  }

  await plan.deleteOne();

  await cache.del(CACHE_KEYS.plans());
};

export default {
  createPlan,
  updatePlan,
  getPlanById,
  getAllPlans,
  deletePlan,
};
