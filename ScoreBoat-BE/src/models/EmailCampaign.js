// scoreboat-api/src/models/EmailCampaign.js
import mongoose from "mongoose";

const resultSchema = new mongoose.Schema(
  {
    email: { type: String, required: true },
    status: {
      type: String,
      enum: ["created", "skipped", "failed"],
      required: true,
    },
    note: { type: String, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    magicLoginUrl: { type: String },
  },
  { _id: false }
);

const emailCampaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    planType: {
      type: String,
      enum: ["FREE", "TRY", "PRO"],
      required: true,
      uppercase: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    totalEmails: { type: Number, default: 0 },
    created: { type: Number, default: 0 },
    skipped: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    results: [resultSchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    processingStartedAt: { type: Date },
    completedAt: { type: Date },
    isArchived: { type: Boolean, default: false, index: true },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const EmailCampaign = mongoose.model("EmailCampaign", emailCampaignSchema);
export default EmailCampaign;
