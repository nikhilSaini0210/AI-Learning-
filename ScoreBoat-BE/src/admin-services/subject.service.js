import Course from "../models/Course.js";
import Exam from "../models/Exam.js";
import Subject from "../models/Subject.js";
import AppError from "../utils/AppError.js";
import cache, { CACHE_KEYS } from "../utils/cacheService.js";

const createSubject = async ({
  examId,
  title,
  subjectId,
  courseId,
  disabled = false,
  isActive = true,
}) => {
  const existing = await Subject.findOne({ subjectId });

  if (existing) {
    throw new AppError(
      "Subject ID already exists",
      400,
      "DUPLICATE_SUBJECT_ID",
    );
  }

  const course = await Course.findOne({ courseId });

  if (!course) {
    throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
  }

  const exam = await Exam.findOne({ examId });
  if (!exam) {
    throw new AppError("Exam not found", 404, "EXAM_NOT_FOUND");
  }

  const result = await Subject.create({
    examId,
    courseId,
    title,
    subjectId,
    disabled,
    isActive,
  });

  await cache.del(CACHE_KEYS.subjects(examId));

  return result;
};

const getAllSubjects = async (filters = {}) => {
  const {
    search,
    isActive,
    courseId,
    subjectId,
    page = 1,
    limit = 20,
  } = filters;

  const query = {};

  if (search) {
    query.$or = [
      { subjectId: { $regex: search, $options: "i" } },
      { title: { $regex: search, $options: "i" } },
    ];
  }

  if (typeof isActive === "boolean") {
    query.isActive = isActive;
  }

  if (courseId) {
    query.courseId = courseId;
  }

  if (subjectId) {
    query.subjectId = subjectId;
  }

  const skip = (page - 1) * limit;

  const [subjects, total] = await Promise.all([
    Subject.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),

    Subject.countDocuments(query),
  ]);

  return {
    subjects,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

const getSubjectById = async (id) => {
  const subject = await Subject.findById(id);

  if (!subject) {
    throw new AppError("Subject not found", 404, "SUBJECT_NOT_FOUND");
  }
  return subject;
};

const updateSubject = async (id, data) => {
  const subject = await Subject.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!subject) {
    throw new AppError("Subject not found", 404, "SUBJECT_NOT_FOUND");
  }

  await cache.delPattern("subjects:exam:*");

  return subject;
};

const deleteSubject = async (id) => {
  const subject = await Subject.findByIdAndDelete(id);
  if (!subject) {
    throw new AppError("Subject not found", 404, "SUBJECT_NOT_FOUND");
  }

  await cache.delPattern("subjects:exam:*");
};

export default {
  createSubject,
  getAllSubjects,
  updateSubject,
  deleteSubject,
  getSubjectById,
};
