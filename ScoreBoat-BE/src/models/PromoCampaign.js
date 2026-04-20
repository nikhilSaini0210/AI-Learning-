import mongoose from "mongoose";

const promoCampaignSchema = new mongoose.Schema(
  {
    campaignId: { type: String, required: true, unique: true, index: true },
    title: { type: String, trim: true },
    description: { type: String, trim: true },
    startsAt: { type: Date, default: Date.now, index: true },
    expiresAt: { type: Date, index: true },
    isActive: { type: Boolean, default: true, index: true },
    promoExamQuota: { type: Number, default: 0 },
    meta: { type: Object },
  },
  { timestamps: true },
);

const PromoCampaign = mongoose.model("PromoCampaign", promoCampaignSchema);
export default PromoCampaign;
