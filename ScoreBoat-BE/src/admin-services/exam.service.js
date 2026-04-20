import Course from "../models/Course.js";
import Exam from "../models/Exam.js";
import Subject from "../models/Subject.js";
import AppError from "../utils/AppError.js";
import cache, { CACHE_KEYS } from "../utils/cacheService.js";
import subjectService from "./subject.service.js";

const createExam = async ({
  examId,
  title,
  courseId,
  disabled = false,
  isActive = true,
}) => {
  const existing = await Exam.findOne({ examId });

  if (existing) {
    throw new AppError("Exam ID already exists", 400, "DUPLICATE_EXAM_ID");
  }

  const course = await Course.findOne({ courseId });
  if (!course) {
    throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
  }

  const result = await Exam.create({
    examId,
    title,
    courseId,
    disabled,
    isActive,
  });

  await cache.del(CACHE_KEYS.exams(courseId));

  return result;
};

const getAllExams = async (filters = {}) => {
  const { search, isActive, page = 1, limit = 20, courseId } = filters;

  const query = {};

  if (search) {
    query.$or = [
      { examId: { $regex: search, $options: "i" } },
      { title: { $regex: search, $options: "i" } },
    ];
  }

  if (typeof isActive === "boolean") {
    query.isActive = isActive;
  }

  if (courseId) {
    query.courseId = courseId;
  }

  const skip = (page - 1) * limit;

  const [exams, total] = await Promise.all([
    Exam.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Exam.countDocuments(query),
  ]);

  return {
    exams,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

const getAllExamsFilters = async () => {
  const examResult = await Exam.find(
    { isActive: true },
    { title: 1, courseId: 1, examId: 1, _id: 0 },
  ).sort({ createdAt: -1 });

  const courseResult = await Course.find(
    { isActive: true },
    { title: 1, courseId: 1, _id: 0 },
  ).sort({ createdAt: -1 });

  const exam = examResult.map((c) => ({
    label: c.title,
    value: c.examId,
    identifier: c.courseId,
  }));

  const course = courseResult.map((c) => ({
    label: c.title,
    value: c.courseId,
  }));

  return {
    exam,
    course,
  };
};

const getExamById = async (id) => {
  const exam = await Exam.findById(id);

  if (!exam) {
    throw new AppError("Exam not found", 404, "EXAM_NOT_FOUND");
  }

  const subjects = await Subject.find({
    examId: exam.examId,
    courseId: exam.courseId,
  });

  return {
    ...exam.toObject(),
    subjects,
  };
};

const updateExam = async (id, data) => {
  const exam = await Exam.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!exam) {
    throw new AppError("Exam not found", 404, "EXAM_NOT_FOUND");
  }

  await cache.delPattern("exams:course:*");

  return exam;
};

const deleteExam = async (id) => {
  const exam = await Exam.findByIdAndDelete(id);
  if (!exam) {
    throw new AppError("Exam not found", 404, "EXAM_NOT_FOUND");
  }
  await Subject.deleteMany({ examId: exam.examId });

  await cache.delPattern("exams:course:*");
  await cache.delPattern("subjects:exam:*");
};

export default {
  createExam,
  getAllExams,
  getExamById,
  updateExam,
  deleteExam,
  getAllExamsFilters,
};
