import mongoose from "mongoose";

const modeSchema = new mongoose.Schema(
  {
    modeId: {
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
    description: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

modeSchema.index({ isActive: 1 });
modeSchema.index({ title: "text", modeId: "text" });

const Mode = mongoose.model("Mode", modeSchema);

export default Mode;
