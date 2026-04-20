import { body, param, query } from "express-validator";
import mongoose from "mongoose";

const startExamValidators = [
  body("exam")
    .trim()
    .notEmpty()
    .withMessage("Exam name is required")
    .isLength({ max: 100 })
    .withMessage("Exam name must be less than 100 characters"),
  body("subject")
    .trim()
    .notEmpty()
    .withMessage("Subject is required")
    .isLength({ max: 50 })
    .withMessage("Subject must be less than 50 characters"),
  body("topic")
    .trim()
    .notEmpty()
    .withMessage("Topic is required")
    .isLength({ max: 100 })
    .withMessage("Topic must be less than 100 characters"),
  body("totalQuestions")
    .notEmpty()
    .withMessage("Total questions is required")
    .isInt({ min: 1 })
    .withMessage("Total questions must be at least 1"),
];

const updateAttemptValidators = [
  param("id")
    .notEmpty()
    .withMessage("Exam result ID is required")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Invalid exam result ID");
      }
      return true;
    }),
  body("question")
    .notEmpty()
    .withMessage("Question data is required")
    .isObject()
    .withMessage("Question must be an object"),
  body("question.question").notEmpty().withMessage("Question text is required"),
  body("question.options")
    .isArray({ min: 2 })
    .withMessage("At least 2 options are required"),
  body("question.correctAnswer")
    .isInt({ min: 0 })
    .withMessage("Correct answer index is required"),
  body("question.difficulty")
    .optional()
    .isIn(["easy", "medium", "hard"])
    .withMessage("Difficulty must be easy, medium, or hard"),
];

const submitExamValidators = [
  param("id")
    .notEmpty()
    .withMessage("Exam result ID is required")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Invalid exam result ID");
      }
      return true;
    }),
  body("question")
    .notEmpty()
    .withMessage("Question data is required")
    .isObject()
    .withMessage("Question must be an object"),
  body("question.question").notEmpty().withMessage("Question text is required"),
  body("question.options")
    .isArray({ min: 2 })
    .withMessage("At least 2 options are required"),
  body("question.correctAnswer")
    .isInt({ min: 0 })
    .withMessage("Correct answer index is required"),
  body("question.difficulty")
    .optional()
    .isIn(["easy", "medium", "hard"])
    .withMessage("Difficulty must be easy, medium, or hard"),
];

const getExamResultValidators = [
  param("id")
    .notEmpty()
    .withMessage("Exam result ID is required")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Invalid exam result ID");
      }
      return true;
    }),
];

const getLeaderboardValidators = [
  query("exam").notEmpty().withMessage("Exam name is required").trim(),
  query("subject")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Subject cannot be empty"),
  query("topic")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Topic filter cannot be empty"),
];

const getRecentExamResultsValidators = [
  query("limit")
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage("Limit must be between 1 and 20"),
];

export {
  startExamValidators,
  updateAttemptValidators,
  submitExamValidators,
  getExamResultValidators,
  getLeaderboardValidators,
  getRecentExamResultsValidators,
};
