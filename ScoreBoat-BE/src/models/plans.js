import mongoose from "mongoose";

const PlanSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      minlength: 2,
      maxlength: 30,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    flashCardsPerWeek: {
      type: Number,
      required: true,
      min: 0,
    },
    // Monthly-based limits (TRY / PRO / future plans)
    mockTestsPerMonth: {
      type: Number,
      min: 0,
    },
    examsPerMonth: {
      type: Number,
      min: 0,
    },
    // Total-based limits (FREE or special plans)
    mockTestsTotal: {
      type: Number,
      min: 0,
    },
    examsTotal: {
      type: Number,
      min: 0,
    },
    durationMonths: {
      type: Number,
      default: null,
      validate: {
        validator: function (v) {
          return v === null || v >= 1;
        },
        message: "Duration must be at least 1 month",
      },
    },

    questionFormats: {
      type: [Number], // e.g. [25, 40, 60]
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

PlanSchema.index({
  name: "text",
  code: "text",
});

PlanSchema.virtual("totalMockTests").get(function () {
  if (this.mockTestsTotal !== undefined) {
    return this.mockTestsTotal;
  }

  if (this.mockTestsPerMonth && this.durationMonths) {
    return this.mockTestsPerMonth * this.durationMonths;
  }

  return 0;
});

PlanSchema.virtual("totalExams").get(function () {
  if (this.examsTotal !== undefined) {
    return this.examsTotal;
  }

  if (this.examsPerMonth && this.durationMonths) {
    return this.examsPerMonth * this.durationMonths;
  }

  return 0;
});

PlanSchema.pre("save", function () {
  if (this.price > 0) {
    this.mockTestsTotal = undefined;
    this.examsTotal = undefined;
  }

  if (this.price === 0) {
    this.mockTestsPerMonth = undefined;
    this.examsPerMonth = undefined;
    this.durationMonths = null;
  }
});

PlanSchema.set("toJSON", { virtuals: true });
PlanSchema.set("toObject", { virtuals: true });

const Plan = mongoose.model("Plan", PlanSchema);

export default Plan;
