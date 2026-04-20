import mongoose from "mongoose";
import AppError from "../utils/AppError.js";
import { ERRORS } from "../utils/errorUtils.js";

const bookmarksSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    bookmarkType: {
      type: String,
      required: true,
      enum: ["question", "flashcard"],
      index: true,
    },
    question: {
      question: { type: String },
      options: [{ type: String }],
      correctAnswer: { type: Number },
      explanation: { type: String },
      keywords: [{ type: String }],
      subject: { type: String },
      difficulty: { type: String, enum: ["easy", "medium", "hard"] },
    },
    flashcard: {
      topic: { type: String },
      heading: { type: String },
      concept: { type: String },
      difficulty: { type: String, enum: ["easy", "medium", "hard"] },
      keywords: [{ type: String }],
      subject: { type: String },
    },
  },
  {
    timestamps: true,
  },
);

bookmarksSchema.index({ user: 1, bookmarkType: 1 });
bookmarksSchema.index({ user: 1, createdAt: -1 });

bookmarksSchema.pre("save", async function () {
  if (this.bookmarkType === "question" && !this.question?.question) {
    throw new AppError(
      ERRORS.QUESTION_BOOKMARK_INVALID.message,
      ERRORS.QUESTION_BOOKMARK_INVALID.status,
      ERRORS.QUESTION_BOOKMARK_INVALID.code,
    );
  }

  if (this.bookmarkType === "flashcard" && !this.flashcard?.concept) {
    throw new AppError(
      ERRORS.FLASHCARD_BOOKMARK_INVALID.message,
      ERRORS.FLASHCARD_BOOKMARK_INVALID.status,
      ERRORS.FLASHCARD_BOOKMARK_INVALID.code,
    );
  }
});

const Bookmarks = mongoose.model("Bookmarks", bookmarksSchema);

export default Bookmarks;
