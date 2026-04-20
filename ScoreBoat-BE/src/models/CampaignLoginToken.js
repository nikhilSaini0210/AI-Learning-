// scoreboat-api/src/models/CampaignLoginToken.js
import mongoose from "mongoose";

const campaignLoginTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EmailCampaign",
      required: true,
    },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// TTL index: MongoDB auto-deletes expired tokens
campaignLoginTokenSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const CampaignLoginToken = mongoose.model(
  "CampaignLoginToken",
  campaignLoginTokenSchema
);
export default CampaignLoginToken;
