import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    /* ---------- PLAN ---------- */
    planType: {
      type: String, // FREE, TRY, PRO, future
      required: true,
      uppercase: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    /* ---------- FLASH CARDS (WEEKLY) ---------- */
    flashCardsPerWeek: {
      type: Number,
      required: true,
      min: 0,
    },

    flashCardsUsedThisWeek: {
      type: Number,
      default: 0,
      min: 0,
    },

    flashCardsRemainingThisWeek: {
      type: Number,
      default: 0,
      min: 0,
    },

    /* ---------- EXAMS (LIFETIME) ---------- */
    totalExams: {
      type: Number,
      required: true,
      min: 0,
    },
    examsUsed: {
      type: Number,
      default: 0,
      min: 0,
    },
    examsRemaining: {
      type: Number,
      default: 0,
      min: 0,
    },

    /* ---------- EXAMS (MONTHLY – paid plans) ---------- */
    examsPerMonth: {
      type: Number,
      default: 0,
      min: 0,
    },
    examsUsedThisMonth: {
      type: Number,
      default: 0,
      min: 0,
    },
    examsRemainingThisMonth: {
      type: Number,
      default: 0,
      min: 0,
    },

    /* ---------- MOCK TESTS (LIFETIME) ---------- */
    totalMockTests: {
      type: Number,
      default: 0,
      min: 0,
    },

    mockTestsUsed: {
      type: Number,
      default: 0,
      min: 0,
    },

    mockTestsRemaining: {
      type: Number,
      default: 0,
      min: 0,
    },

    /* ---------- MOCK TESTS (MONTHLY – paid plans) ---------- */
    mockTestsPerMonth: {
      type: Number,
      default: 0,
      min: 0,
    },

    mockTestsUsedThisMonth: {
      type: Number,
      default: 0,
      min: 0,
    },

    mockTestsRemainingThisMonth: {
      type: Number,
      default: 0,
      min: 0,
    },

    /* ---------- FEATURES ---------- */
    questionFormats: {
      type: [Number], // from plan.questionFormats
      required: true,
    },

    /* ---------- TIME ---------- */
    startDate: {
      type: Date,
      required: true,
    },

    expiryDate: {
      type: Date,
      default: null, // FREE = lifetime
      index: true,
    },

    currentMonth: {
      type: Number, // 1–12
      required: true,
      min: 1,
      max: 12,
    },

    currentYear: {
      type: Number,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    autoRenew: {
      type: Boolean,
      default: false,
    },

    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
    },
  },
  { timestamps: true },
);

/* ---------- PRE SAVE HOOK ---------- */
subscriptionSchema.pre("save", function () {
  // Flash cards (weekly)
  this.flashCardsRemainingThisWeek = Math.max(
    this.flashCardsPerWeek - this.flashCardsUsedThisWeek,
    0,
  );

  // Exams (lifetime)
  this.examsRemaining = Math.max(this.totalExams - this.examsUsed, 0);

  // Exams (monthly)
  this.examsRemainingThisMonth = Math.max(
    this.examsPerMonth - this.examsUsedThisMonth,
    0,
  );

  // Mock tests (lifetime)
  this.mockTestsRemaining = Math.max(
    this.totalMockTests - this.mockTestsUsed,
    0,
  );

  // Mock tests (monthly)
  this.mockTestsRemainingThisMonth = Math.max(
    this.mockTestsPerMonth - this.mockTestsUsedThisMonth,
    0,
  );
});

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
