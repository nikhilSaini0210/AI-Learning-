import mongoose from "mongoose";
import bcrypt from "bcrypt";
import config from "../config/index.js";

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    provider: {
      type: String,
      enum: ["email", "google", "mobile"],
      default: "email",
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      trim: true,
    },
    mobileCountryCode: {
      type: String,
      trim: true,
      default: "+91",
    },
    isMobileVerified: {
      type: Boolean,
      default: false,
    },
    mobileVerifiedAt: {
      type: Date,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    passwordChangedAt: {
      type: Date,
    },
    roles: {
      type: [String],
      enum: ["student", "admin"],
      default: ["student"],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifiedAt: {
      type: Date,
    },
    // Promotional user fields (additive)
    isPromotionalUser: {
      type: Boolean,
      default: false,
      index: true,
    },
    promotionalCampaign: {
      type: String,
      trim: true,
      index: true,
    },
    promoExpiresAt: {
      type: Date,
      index: true,
    },
    promoExamQuota: {
      type: Number,
      default: 0,
    },
    promoExamUsed: {
      type: Number,
      default: 0,
    },
    promoNotes: {
      type: String,
      trim: true,
    },
    promoImportedRunId: {
      type: String,
      trim: true,
      index: true,
    },
    emailVerificationSentAt: {
      type: Date,
    },
    planType: {
      type: String,
      uppercase: true,
      trim: true,
      default: "FREE",
    },
    account: {
      planType: {
        type: String,
        uppercase: true,
        trim: true,
        default: "FREE",
      },
    },
    promotion: {
      campaignId: { type: String, trim: true, index: true },
      startsAt: { type: Date, index: true },
      expiresAt: { type: Date, index: true },
      isActive: { type: Boolean, default: false, index: true },
      meta: { type: Object },
    },
    exam: {
      examId: {
        type: String,
        trim: true,
        index: true,
      },
      title: {
        type: String,
        trim: true,
      },
    },
    exams: [
      {
        examId: {
          type: String,
          trim: true,
          index: true,
        },
        title: {
          type: String,
          trim: true,
        },
      },
    ],
    course: {
      courseId: {
        type: String,
        trim: true,
        index: true,
      },
      title: {
        type: String,
        trim: true,
      },
    },
    isAcceptPrivacy: {
      type: Boolean,
      default: false,
      required: true,
    },
    lastLogin: {
      type: Date,
    },
    temporaryBlockedUntil: {
      type: Date,
      default: null,
      index: true,
    },
    permanentBlockedAt: {
      type: Date,
      default: null,
      index: true,
    },
    blockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    blockReason: {
      type: String,
      trim: true,
    },
    tempPasswordExpiresAt: {
      type: Date,
      default: null,
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },

    lastUpgradeEmailSent: {
      type: Date,
      default: null,
      index: true,
    },

    emailPreferences: {
      paymentReminders: {
        type: Boolean,
        default: true,
      },
      upgradeOffers: {
        type: Boolean,
        default: true,
      },
      invoices: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

userSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: {
      email: { $exists: true, $ne: null },
    },
  },
);

userSchema.index(
  { mobile: 1 },
  {
    unique: true,
    partialFilterExpression: {
      mobile: { $exists: true, $ne: null },
    },
  },
);

userSchema.index(
  { tempPasswordExpiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: {
      tempPasswordExpiresAt: { $exists: true, $ne: null },
    },
  },
);

userSchema.virtual("isTempPasswordExpired").get(function () {
  if (!this.tempPasswordExpiresAt) return false;
  return new Date() > this.tempPasswordExpiresAt;
});

userSchema.virtual("isBlocked").get(function () {
  if (this.permanentBlockedAt) {
    return true;
  }

  if (this.temporaryBlockedUntil) {
    const now = new Date();
    return now < this.temporaryBlockedUntil;
  }

  return false;
});

userSchema.virtual("isPermanentlyBlocked").get(function () {
  return !!this.permanentBlockedAt;
});

userSchema.virtual("isTemporarilyBlocked").get(function () {
  if (this.temporaryBlockedUntil) {
    const now = new Date();
    return now < this.temporaryBlockedUntil;
  }
  return false;
});

userSchema.methods.checkAndClearExpiredBlock = async function () {
  if (this.temporaryBlockedUntil) {
    const now = new Date();
    if (now >= this.temporaryBlockedUntil) {
      this.temporaryBlockedUntil = null;
      await this.save();
      return true;
    }
  }
  return false;
};

userSchema.pre("save", function () {
  if (!this.isModified("passwordHash") || this.isNew) return;
  this.passwordChangedAt = Date.now() - 1000;
});

// Compare password
userSchema.methods.comparePassword = async function (password) {
  if (!this.passwordHash) {
    return false;
  }
  return await bcrypt.compare(password, this.passwordHash);
};

// Create with password hash
userSchema.statics.createWithPassword = async function ({
  email,
  password,
  username,
  isAcceptPrivacy,
}) {
  const saltRounds = config.bcryptRounds ?? 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);
  const userDoc = await this.create({
    email,
    passwordHash,
    username,
    passwordChangedAt: new Date(),
    provider: "email",
    isAcceptPrivacy,
  });
  return userDoc;
};

function hideSensitive(doc, ret) {
  delete ret.passwordHash;
  return ret;
}

userSchema.set("toJSON", {
  transform: hideSensitive,
  virtuals: true,
});

userSchema.set("toObject", {
  transform: hideSensitive,
  virtuals: true,
});

const User = mongoose.model("User", userSchema);

export default User;
