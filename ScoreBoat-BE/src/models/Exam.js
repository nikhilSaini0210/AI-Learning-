import mongoose from "mongoose";

const examSchema = new mongoose.Schema(
  {
    examId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    courseId: {
      type: String,
      required: true,
      ref: "Course",
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

examSchema.index({ isActive: 1, disabled: 1 });
examSchema.index({ courseId: 1 });
examSchema.index({ title: "text", examId: "text" });

const Exam = mongoose.model("Exam", examSchema);

export default Exam;
