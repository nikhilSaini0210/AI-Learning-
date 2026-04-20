import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    courseId: {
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
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

courseSchema.index({ isActive: 1 });
courseSchema.index({ title: "text", courseId: "text" });

const Course = mongoose.model("Course", courseSchema);

export default Course;
