import Course from "../models/Course.js";
import Exam from "../models/Exam.js";
import Subject from "../models/Subject.js";
import AppError from "../utils/AppError.js";
import cache, { CACHE_KEYS } from "../utils/cacheService.js";

const createCourse = async ({ courseId, title, isActive = true }) => {
  const existing = await Course.findOne({ courseId });

  if (existing) {
    throw new AppError("Course ID already exists", 400, "DUPLICATE_COURSE_ID");
  }

  const result = await Course.create({ courseId, title, isActive });

  await cache.del(CACHE_KEYS.courses());

  return result;
};

const getAllCourses = async (filters = {}) => {
  const { search, isActive, page = 1, limit = 20 } = filters;

  const query = {};

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { courseId: { $regex: search, $options: "i" } },
    ];
  }

  if (typeof isActive === "boolean") {
    query.isActive = isActive;
  }

  const skip = (page - 1) * limit;

  const [courses, total] = await Promise.all([
    Course.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Course.countDocuments(query),
  ]);

  return {
    courses,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

const getAllCoursesFilters = async () => {
  const result = await Course.find(
    { isActive: true },
    { title: 1, courseId: 1, _id: 0 },
  ).sort({ createdAt: -1 });

  return result.map((c) => ({
    label: c.title,
    value: c.courseId,
  }));
};

const getCourseById = async (id) => {
  const course = await Course.findById(id);

  if (!course) {
    throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
  }

  const exams = await Exam.find({ courseId: course.courseId });

  return {
    ...course.toObject(),
    exams,
  };
};

const updateCourse = async (id, data) => {
  const course = await Course.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!course) {
    throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
  }

  await cache.del(CACHE_KEYS.courses());

  return course;
};

const deleteCourse = async (id) => {
  const course = await Course.findByIdAndDelete(id);
  if (!course) {
    throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
  }
  await Exam.deleteMany({ courseId: course.courseId });
  await Subject.deleteMany({ courseId: course.courseId });

  await cache.del(CACHE_KEYS.courses());
  await cache.delPattern("exams:course:*");
  await cache.delPattern("subjects:exam:*");
};

export default {
  createCourse,
  getAllCourses,
  deleteCourse,
  getCourseById,
  updateCourse,
  getAllCoursesFilters,
};
