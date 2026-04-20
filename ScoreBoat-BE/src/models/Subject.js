import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    subjectId: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    examId: {
      type: String,
      required: true,
      ref: "Exam",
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

subjectSchema.index({ isActive: 1, disabled: 1 });
subjectSchema.index({ courseId: 1 });
subjectSchema.index({ examId: 1 });
subjectSchema.index({ title: "text", subjectId: "text" });

subjectSchema.index({ subjectId: 1, examId: 1, courseId: 1 }, { unique: true });

const Subject = mongoose.model("Subject", subjectSchema);

export default Subject;
