import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    planType: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    amount: {
      type: String,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      sparse: true,
      index: true,
    },
    razorpaySignature: {
      type: String,
    },
    status: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED", "CANCELLED"],
      default: "PENDING",
      index: true,
    },
    paymentMethod: {
      type: String,
    },
    email: {
      type: String,
      trim: true,
    },

    mobile: {
      type: String,
      trim: true,
    },

    // Invoice fields
    invoicePath: {
      type: String,
      default: null,
    },
    invoiceNumber: {
      type: String,
      default: null,
    },

    // Payment reminder tracking
    remindersSent: {
      type: Number,
      default: 0,
    },
    lastReminderSent: {
      type: Date,
      default: null,
    },

    failureReason: {
      type: String,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    paidAt: {
      type: Date,
      default: null,
      index: true,
    },
    metadata: {
      type: Map,
      of: String,
    },

    couponId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coupon",
      default: null,
    },
    couponSavings: { type: Number, default: 0 },
    originalAmount: { type: Number },
    finalAmount: { type: Number },
  },
  { timestamps: true },
);

paymentSchema.index({ status: 1, createdAt: 1, remindersSent: 1 });

// Update timestamp on save
paymentSchema.pre("save", function () {
  this.updatedAt = new Date();
});

// Index for querying recent payments
paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
