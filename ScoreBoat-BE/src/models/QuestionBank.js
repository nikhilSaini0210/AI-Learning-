import mongoose from "mongoose";

const questionBankSchema = new mongoose.Schema(
  {
    examId: {
      type: String,
      required: true,
      trim: true,
    },
    courseId: {
      type: String,
      required: true,
      trim: true,
    },
    subjectId: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    question: {
      type: String,
      required: true,
      trim: true,
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => v.length === 4,
        message: "Options must have exactly 4 items",
      },
    },
    answer: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    explanation: {
      type: String,
      trim: true,
      default: "",
    },
    difficulty: {
      type: String,
      required: true,
      enum: ["easy", "medium", "hard"],
    },
    keywords: {
      type: [String],
      default: [],
    },
    year: {
      type: Number,
      default: null,
    },
    source: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Primary retrieval index — filter before text search
questionBankSchema.index({ examId: 1, subjectId: 1, status: 1 });

// Text search index for hybrid retrieval
questionBankSchema.index(
  { question: "text", topic: "text", keywords: "text" },
  { weights: { keywords: 3, topic: 2, question: 1 }, name: "text_search" }
);

// Admin list queries
questionBankSchema.index({ status: 1, createdAt: -1 });

// Year filter
questionBankSchema.index({ year: 1 }, { sparse: true });

const QuestionBank = mongoose.model("QuestionBank", questionBankSchema);

export default QuestionBank;
