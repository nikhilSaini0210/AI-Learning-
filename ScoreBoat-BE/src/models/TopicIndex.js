import mongoose from "mongoose";

const topicIndexSchema = new mongoose.Schema(
  {
    examId: { type: String, required: true },
    subjectId: { type: String, required: true },
    topic: { type: String, required: true },
    questionCount: { type: Number, default: 0 },
    difficultyDistribution: {
      easy: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      hard: { type: Number, default: 0 },
    },
    topKeywords: [String],
    avgQuestionLength: { type: Number, default: 0 },
    sampleQuestion: { type: String, default: "" },
    styleSummary: { type: String, default: "" },
    lastBuiltAt: { type: Date, default: Date.now },
  },
  { timestamps: false },
);

// Unique compound index — one entry per (exam, subject, topic) triple
topicIndexSchema.index(
  { examId: 1, subjectId: 1, topic: 1 },
  { unique: true },
);

export default mongoose.model("TopicIndex", topicIndexSchema);
