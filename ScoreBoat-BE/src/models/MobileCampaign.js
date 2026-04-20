import mongoose from "mongoose";

const resultSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true, minlength: 10, maxlength: 10 },
    countryCode: { type: String, default: "+91" },
    status: {
      type: String,
      enum: ["created", "skipped", "failed"],
      required: true,
    },
    note: { type: String, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    magicLoginUrl: { type: String },
  },
  { _id: false },
);

const mobileCampaignSchema = new mongoose.Schema(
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
    totalPhones: { type: Number, default: 0 },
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
  { timestamps: true },
);

const MobileCampaign = mongoose.model("MobileCampaign", mobileCampaignSchema);

export default MobileCampaign;
