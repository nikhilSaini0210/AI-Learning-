import mongoose from "mongoose";

const QuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },
    options: [
      {
        type: String,
        required: true,
      },
    ],
    correctAnswer: {
      type: Number,
      required: true,
    },
    userAnswer: {
      type: Number,
      default: null,
    },
    userTimeTaken: {
      type: Number,
      default: 0,
    },
    isCorrect: {
      type: Boolean,
      default: null,
    },
    explanation: {
      type: String,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
    },
    keywords: [{ type: String }],
  },
  { _id: true },
);

const ExamResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    mode: {
      type: String,
    },
    questions: [QuestionSchema],
    exam: {
      type: String,
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
    },
    topic: {
      type: String,
      required: true,
    },
    examDate: {
      type: Date,
      default: Date.now,
      required: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: false,
    },
    timeTaken: {
      type: Number,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    attemptedQuestions: {
      type: Number,
      default: 0,
    },
    correct: {
      type: Number,
      default: 0,
    },
    incorrect: {
      type: Number,
      default: 0,
    },
    scorePercentage: {
      type: Number,
      default: 0,
    },
    isSubmitted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

ExamResultSchema.pre("save", async function () {
  if (this.isSubmitted && this.startTime && this.endTime && !this.timeTaken) {
    this.timeTaken = Math.floor(
      (this.endTime.getTime() - this.startTime.getTime()) / 1000,
    );
  }

  if (this.questions && this.questions.length > 0) {
    let attempted = 0;
    let correct = 0;
    let incorrect = 0;

    this.questions.forEach((q) => {
      if (q.userAnswer !== null && q.userAnswer !== undefined) {
        attempted++;
        if (q.userAnswer === q.correctAnswer) {
          correct++;
          q.isCorrect = true;
        } else {
          incorrect++;
          q.isCorrect = false;
        }
      }
    });

    this.attemptedQuestions = attempted;
    this.correct = correct;
    this.incorrect = incorrect;

    if (this.totalQuestions > 0) {
      this.scorePercentage = parseFloat(
        ((correct / this.totalQuestions) * 100).toFixed(2),
      );
    }
  }
});

ExamResultSchema.index({ user: 1, examDate: -1 });
ExamResultSchema.index({ exam: 1, topic: 1 });
ExamResultSchema.index({ exam: 1, scorePercentage: -1 });
ExamResultSchema.index({ subject: 1 });

const ExamResult = mongoose.model("ExamResult", ExamResultSchema);

export default ExamResult;
