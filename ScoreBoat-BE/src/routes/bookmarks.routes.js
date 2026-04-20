import express from "express";
import {
  requireAuth,
  requireVerifiedUser,
} from "../middlewares/auth.middleware.js";
import {
  addBookmarkValidators,
  deleteBookmarkValidators,
  deleteMultipleBookmarksValidators,
  getAllBookmarksValidators,
  getBookmarkByIdValidators,
  searchBookmarksValidators,
} from "../middlewares/bookmarks.validators.js";
import bookmarksController from "../controllers/bookmarks.controller.js";
import { runValidation } from "../utils/runValidation.js";

const router = express.Router();

router.use(requireAuth, requireVerifiedUser);

router.post(
  "/",
  addBookmarkValidators,
  runValidation,
  bookmarksController.addBookmark,
);

router.get(
  "/",
  getAllBookmarksValidators,
  runValidation,
  bookmarksController.getAllBookmarks,
);

router.get(
  "/search",
  searchBookmarksValidators,
  runValidation,
  bookmarksController.searchBookmarks,
);

router.get(
  "/:id",
  getBookmarkByIdValidators,
  runValidation,
  bookmarksController.getBookmarkById,
);

router.delete(
  "/:id",
  deleteBookmarkValidators,
  runValidation,
  bookmarksController.deleteBookmark,
);

router.post(
  "/delete-multiple",
  deleteMultipleBookmarksValidators,
  runValidation,
  bookmarksController.deleteMultipleBookmarks,
);

export default router;
