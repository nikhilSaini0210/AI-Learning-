import { body, param, query } from "express-validator";
import mongoose from "mongoose";

const addBookmarkValidators = [
  body("bookmarkType")
    .notEmpty()
    .withMessage("Bookmark type is required")
    .isIn(["question", "flashcard"])
    .withMessage("Bookmark type must be either 'question' or 'flashcard'"),
  body("question")
    .if(body("bookmarkType").equals("question"))
    .notEmpty()
    .withMessage("Question data is required for question bookmarks")
    .isObject()
    .withMessage("Question must be an object"),
  body("question.question")
    .if(body("bookmarkType").equals("question"))
    .notEmpty()
    .withMessage("Question text is required"),
  body("question.options")
    .if(body("bookmarkType").equals("question"))
    .isArray({ min: 2 })
    .withMessage("At least 2 options are required"),
  body("question.correctAnswer")
    .if(body("bookmarkType").equals("question"))
    .isInt({ min: 0 })
    .withMessage("Correct answer index is required"),
  body("question.subject")
    .if(body("bookmarkType").equals("question"))
    .notEmpty()
    .withMessage("Subject is required"),
  body("question.difficulty")
    .if(body("bookmarkType").equals("question"))
    .isIn(["easy", "medium", "hard"])
    .withMessage("Difficulty must be easy, medium, or hard"),
  body("flashcard")
    .if(body("bookmarkType").equals("flashcard"))
    .notEmpty()
    .withMessage("Flashcard data is required for flashcard bookmarks")
    .isObject()
    .withMessage("Flashcard must be an object"),
  body("flashcard.heading")
    .if(body("bookmarkType").equals("flashcard"))
    .notEmpty()
    .withMessage("Flashcard heading is required"),
  body("flashcard.concept")
    .if(body("bookmarkType").equals("flashcard"))
    .notEmpty()
    .withMessage("Flashcard concept is required"),
  body("flashcard.subject")
    .if(body("bookmarkType").equals("flashcard"))
    .notEmpty()
    .withMessage("Subject is required"),
  body("flashcard.difficulty")
    .if(body("bookmarkType").equals("flashcard"))
    .isIn(["easy", "medium", "hard"])
    .withMessage("Difficulty must be easy, medium, or hard"),
];

const getBookmarkByIdValidators = [
  param("id")
    .notEmpty()
    .withMessage("Bookmark ID is required")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Invalid bookmark ID");
      }
      return true;
    }),
];

const deleteBookmarkValidators = [
  param("id")
    .notEmpty()
    .withMessage("Bookmark ID is required")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Invalid bookmark ID");
      }
      return true;
    }),
];

const getAllBookmarksValidators = [
  query("bookmarkType")
    .optional()
    .isIn(["question", "flashcard"])
    .withMessage("Bookmark type must be either 'question' or 'flashcard'"),
  query("subject")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Subject cannot be empty"),
  query("difficulty")
    .optional()
    .isIn(["easy", "medium", "hard"])
    .withMessage("Difficulty must be easy, medium, or hard"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
  query("sortBy")
    .optional()
    .isIn(["createdAt", "updatedAt"])
    .withMessage("Invalid sort field"),
  query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("Sort order must be asc or desc"),
];

const deleteMultipleBookmarksValidators = [
  body("bookmarkIds")
    .notEmpty()
    .withMessage("Bookmark IDs are required")
    .isArray({ min: 1 })
    .withMessage("Bookmark IDs must be a non-empty array")
    .custom((value) => {
      const allValid = value.every((id) => mongoose.Types.ObjectId.isValid(id));
      if (!allValid) {
        throw new Error("All bookmark IDs must be valid MongoDB ObjectIds");
      }
      return true;
    }),
];

const searchBookmarksValidators = [
  query("q")
    .notEmpty()
    .withMessage("Search query (q) is required")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Search query cannot be empty"),
  query("bookmarkType")
    .optional()
    .isIn(["question", "flashcard"])
    .withMessage("Bookmark type must be either 'question' or 'flashcard'"),
  query("subject")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Subject cannot be empty"),
  query("difficulty")
    .optional()
    .isIn(["easy", "medium", "hard"])
    .withMessage("Difficulty must be easy, medium, or hard"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];

export {
  addBookmarkValidators,
  getBookmarkByIdValidators,
  deleteBookmarkValidators,
  getAllBookmarksValidators,
  deleteMultipleBookmarksValidators,
  searchBookmarksValidators,
};
