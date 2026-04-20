import Coupon from "../models/Coupon.js";
import Course from "../models/Course.js";
import Exam from "../models/Exam.js";
import Mode from "../models/Mode.js";
import Plan from "../models/plans.js";
import Subject from "../models/Subject.js";
import cache, { CACHE_KEYS, CACHE_TTL } from "../utils/cacheService.js";

const getActiveCourses = async (search) => {
  // Only cache non-search requests
  if (!search) {
    const cached = await cache.get(CACHE_KEYS.courses());
    if (cached) return cached;
  }

  const query = { isActive: true };

  if (search) {
    query.$text = { $search: search };
  }

  const results = await Course.find(query)
    .select("courseId title")
    .sort(search ? { score: { $meta: "textScore" } } : { createdAt: 1 })
    .lean();

  if (!search) {
    await cache.set(CACHE_KEYS.courses(), results, CACHE_TTL.COURSES);
  }

  return results;
};

const getActiveExams = async ({ search, courseId, limit }) => {
  // Only cache non-search requests with courseId
  if (!search && courseId) {
    const cached = await cache.get(CACHE_KEYS.exams(courseId));
    if (cached) return cached;
  }

  const query = {
    isActive: true,
    disabled: false,
  };

  if (courseId) query.courseId = courseId;
  if (search) {
    query.title = { $regex: `^${search}`, $options: "i" };
  }

  const examQuery = Exam.find(query)
    .select("examId title courseId")
    .sort({ createdAt: 1 })
    .lean();

  if (limit && courseId && !search) {
    examQuery.limit(limit);
  }

  const results = await examQuery;

  if (!search && courseId) {
    await cache.set(CACHE_KEYS.exams(courseId), results, CACHE_TTL.EXAMS);
  }

  return results;
};

const getActiveSubjects = async ({ search, courseId, examId }) => {
  // Only cache non-search requests with examId
  if (!search && examId) {
    const cached = await cache.get(CACHE_KEYS.subjects(examId));
    if (cached) return cached;
  }

  const query = {
    isActive: true,
    disabled: false,
  };

  if (courseId) query.courseId = courseId;
  if (examId) query.examId = examId;

  if (search) {
    query.$text = { $search: search };
  }

  const results = await Subject.find(query)
    .select("subjectId title courseId examId")
    .sort(search ? { score: { $meta: "textScore" } } : { createdAt: 1 })
    .lean();

  if (!search && examId) {
    await cache.set(CACHE_KEYS.subjects(examId), results, CACHE_TTL.SUBJECTS);
  }

  return results;
};

const getActiveModes = async ({ search, modeId }) => {
  const query = {
    isActive: true,
  };

  if (modeId) query.modeId = modeId;

  if (search) {
    query.$text = { $search: search };
  }

  return Mode.find(query)
    .select("modeId title description")
    .sort(search ? { score: { $meta: "textScore" } } : { createdAt: 1 })
    .lean();
};

const getActivePlans = async () => {
  const cached = await cache.get(CACHE_KEYS.plans());
  if (cached) return cached;

  const sortOption = { createdAt: 1 };
  const results = await Plan.find({ isActive: true }).sort(sortOption).lean();

  await cache.set(CACHE_KEYS.plans(), results, CACHE_TTL.PLANS);

  return results;
};

const getActiveCoupons = async () => {
  const now = new Date();

  const query = {
    isActive: true,
    startsAt: { $lte: now },
    $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
  };

  const sortOption = { createdAt: -1 };
  const results = await Coupon.find(query)
    .select(
      "code title description discountType discountValue maxDiscount minPurchase expiresAt",
    )
    .sort(sortOption)
    .lean();

  return results;
};

export default {
  getActiveCourses,
  getActiveExams,
  getActiveSubjects,
  getActiveModes,
  getActivePlans,
  getActiveCoupons,
};
