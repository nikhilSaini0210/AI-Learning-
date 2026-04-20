import mongoose from "mongoose";

const promoLoginTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tokenHash: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    campaign: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      trim: true,
      default: "promo_magic",
    },
  },
  {
    timestamps: true,
  }
);

promoLoginTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const PromoLoginToken = mongoose.model(
  "PromoLoginToken",
  promoLoginTokenSchema,
);

export default PromoLoginToken;
