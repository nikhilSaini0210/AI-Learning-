import { body, param } from "express-validator";
import mongoose from "mongoose";

const createCourseValidators = [
  body("courseId")
    .trim()
    .notEmpty()
    .withMessage("Course ID is required")
    .isLength({ min: 2 })
    .withMessage("Course ID must be at least 2 characters long")
    .isLength({ max: 50 })
    .withMessage("Course ID cannot exceed 50 characters")
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage(
      "Course ID can only contain letters, numbers, hyphens (-), and underscores (_)"
    ),

  body("title")
    .trim()
    .notEmpty()
    .withMessage("Course title is required")
    .isLength({ min: 2 })
    .withMessage("Course title must be at least 2 characters long")
    .isLength({ max: 100 })
    .withMessage("Course title cannot exceed 100 characters"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean value"),
];

const createExamValidators = [
  body("examId")
    .trim()
    .notEmpty()
    .withMessage("Exam ID is required")
    .isLength({ min: 2 })
    .withMessage("Exam ID must be at least 2 characters long")
    .isLength({ max: 50 })
    .withMessage("Exam ID cannot exceed 50 characters")
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage(
      "Exam ID can only contain letters, numbers, hyphens (-), and underscores (_)"
    ),
  body("courseId").trim().notEmpty().withMessage("Course ID is required"),

  body("title")
    .trim()
    .notEmpty()
    .withMessage("Exam title is required")
    .isLength({ min: 2 })
    .withMessage("Exam title must be at least 2 characters long")
    .isLength({ max: 100 })
    .withMessage("Exam title cannot exceed 100 characters"),

  body("disabled")
    .optional()
    .isBoolean()
    .withMessage("disabled must be a boolean value"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean value"),
];

const createSubjectValidators = [
  body("subjectId")
    .trim()
    .notEmpty()
    .withMessage("Subject ID is required")
    .isLength({ min: 2 })
    .withMessage("Subject ID must be at least 2 characters long")
    .isLength({ max: 50 })
    .withMessage("Subject ID cannot exceed 50 characters")
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage(
      "Subject ID can only contain letters, numbers, hyphens (-), and underscores (_)"
    ),
  body("courseId").trim().notEmpty().withMessage("Course ID is required"),
  body("examId").trim().notEmpty().withMessage("Exam ID is required"),

  body("title")
    .trim()
    .notEmpty()
    .withMessage("Subject title is required")
    .isLength({ min: 2 })
    .withMessage("Subject title must be at least 2 characters long")
    .isLength({ max: 100 })
    .withMessage("Subject title cannot exceed 100 characters"),

  body("disabled")
    .optional()
    .isBoolean()
    .withMessage("disabled must be a boolean value"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean value"),
];

const createModeValidators = [
  body("modeId").trim().notEmpty().withMessage("Mode ID is required"),
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
];

const paramsValidators = [
  param("id")
    .notEmpty()
    .withMessage("ID is required")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Invalid ID");
      }
      return true;
    }),
];

const paramsUserValidators = [
  param("userId")
    .notEmpty()
    .withMessage("userId is required")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Invalid userId");
      }
      return true;
    }),
];

// ─── QuestionBank Validators ─────────────────────────────────────────────────

const createQuestionBankValidators = [
  body("examId").trim().notEmpty().withMessage("examId is required"),
  body("subjectId").trim().notEmpty().withMessage("subjectId is required"),
  body("topic")
    .trim()
    .notEmpty()
    .withMessage("topic is required")
    .isLength({ max: 200 })
    .withMessage("topic cannot exceed 200 characters"),
  body("question")
    .trim()
    .notEmpty()
    .withMessage("question is required")
    .isLength({ max: 2000 })
    .withMessage("question cannot exceed 2000 characters"),
  body("options")
    .isArray({ min: 4, max: 4 })
    .withMessage("options must be an array of exactly 4 strings"),
  body("options.*")
    .trim()
    .notEmpty()
    .withMessage("each option must be a non-empty string"),
  body("answer")
    .isInt({ min: 0, max: 3 })
    .withMessage("answer must be an integer 0-3"),
  body("difficulty")
    .isIn(["easy", "medium", "hard"])
    .withMessage("difficulty must be easy, medium, or hard"),
  body("keywords")
    .optional()
    .isArray()
    .withMessage("keywords must be an array"),
  body("year")
    .optional({ nullable: true })
    .isInt({ min: 1990, max: 2100 })
    .withMessage("year must be between 1990 and 2100"),
  body("explanation").optional().isString(),
  body("source").optional().isString(),
];

const updateQuestionBankValidators = [
  body("topic")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("topic cannot exceed 200 characters"),
  body("question")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("question cannot exceed 2000 characters"),
  body("options")
    .optional()
    .isArray({ min: 4, max: 4 })
    .withMessage("options must be an array of exactly 4 strings"),
  body("options.*")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("each option must be a non-empty string"),
  body("answer")
    .optional()
    .isInt({ min: 0, max: 3 })
    .withMessage("answer must be an integer 0-3"),
  body("difficulty")
    .optional()
    .isIn(["easy", "medium", "hard"])
    .withMessage("difficulty must be easy, medium, or hard"),
  body("keywords")
    .optional()
    .isArray()
    .withMessage("keywords must be an array"),
  body("year")
    .optional({ nullable: true })
    .isInt({ min: 1990, max: 2100 })
    .withMessage("year must be between 1990 and 2100"),
  body("explanation").optional().isString(),
  body("source").optional().isString(),
];

const bulkDeleteQuestionBankValidators = [
  body("ids")
    .isArray({ min: 1, max: 500 })
    .withMessage("ids must be a non-empty array of up to 500 items"),
  body("ids.*")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Each id must be a valid MongoDB ObjectId");
      }
      return true;
    }),
];

const bulkPublishQuestionBankValidators = [
  body("ids")
    .isArray({ min: 1, max: 500 })
    .withMessage("ids must be a non-empty array of up to 500 items"),
  body("ids.*")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Each id must be a valid MongoDB ObjectId");
      }
      return true;
    }),
];

export {
  createCourseValidators,
  paramsValidators,
  createExamValidators,
  createSubjectValidators,
  createModeValidators,
  paramsUserValidators,
  createQuestionBankValidators,
  updateQuestionBankValidators,
  bulkDeleteQuestionBankValidators,
  bulkPublishQuestionBankValidators,
};
