import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * AI Usage Model
 * Tracks AI token usage for analytics and cost calculation
 */
const aiUsageSchema = new Schema(
  {
    // User who made the request (null for system/admin requests)
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
      sparse: true,
    },

    // Denormalized email — survives user deletion, used as fallback in logs
    userEmail: {
      type: String,
      default: null,
    },

    // AI provider (groq, openai, etc.)
    provider: {
      type: String,
      required: true,
      enum: ["groq", "openai", "anthropic"],
      default: "groq",
    },

    // Model used
    model: {
      type: String,
      required: true,
      index: true,
    },

    // Token usage
    promptTokens: {
      type: Number,
      required: true,
      default: 0,
    },

    completionTokens: {
      type: Number,
      required: true,
      default: 0,
    },

    totalTokens: {
      type: Number,
      required: true,
      default: 0,
    },

    // Request details
    requestType: {
      type: String,
      enum: ["question", "flashcard", "explanation", "other"],
      default: "other",
    },

    // Response time in milliseconds
    responseTime: {
      type: Number,
    },

    // Success/failure status
    status: {
      type: String,
      enum: ["success", "error", "timeout"],
      default: "success",
    },

    // Error message if failed
    errorMessage: {
      type: String,
    },

    // Cost calculation (in USD, can be updated based on provider pricing)
    estimatedCost: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
aiUsageSchema.index({ createdAt: -1 });
aiUsageSchema.index({ userId: 1, createdAt: -1 });
aiUsageSchema.index({ provider: 1, model: 1, createdAt: -1 });
aiUsageSchema.index({ status: 1, createdAt: -1 });

// Pre-save hook to calculate total tokens if not provided
aiUsageSchema.pre("save", function () {
  if (!this.totalTokens && (this.promptTokens || this.completionTokens)) {
    this.totalTokens = (this.promptTokens || 0) + (this.completionTokens || 0);
  }
});

// Static method to calculate cost based on provider and model
aiUsageSchema.statics.calculateCost = function (provider, model, promptTokens, completionTokens) {
  // Groq pricing (as of 2024 - update as needed)
  const pricingTable = {
    groq: {
      "llama-3.3-70b-versatile": {
        promptCostPer1M: 0.59,
        completionCostPer1M: 0.79,
      },
      "llama-3.1-8b-instant": {
        promptCostPer1M: 0.05,
        completionCostPer1M: 0.08,
      },
      "llama-3.1-70b-versatile": {
        promptCostPer1M: 0.59,
        completionCostPer1M: 0.79,
      },
      "mixtral-8x7b-32768": {
        promptCostPer1M: 0.24,
        completionCostPer1M: 0.24,
      },
    },
    openai: {
      "gpt-4": {
        promptCostPer1M: 30.0,
        completionCostPer1M: 60.0,
      },
      "gpt-3.5-turbo": {
        promptCostPer1M: 0.5,
        completionCostPer1M: 1.5,
      },
    },
  };

  const pricing = pricingTable[provider]?.[model];
  if (!pricing) {
    return 0; // Unknown model, return 0 cost
  }

  const promptCost = (promptTokens / 1000000) * pricing.promptCostPer1M;
  const completionCost = (completionTokens / 1000000) * pricing.completionCostPer1M;

  return promptCost + completionCost;
};

// Static method to get usage statistics
aiUsageSchema.statics.getStatistics = async function (filter = {}) {
  const stats = await this.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        totalRequests: { $sum: 1 },
        successfulRequests: {
          $sum: { $cond: [{ $eq: ["$status", "success"] }, 1, 0] },
        },
        failedRequests: {
          $sum: { $cond: [{ $ne: ["$status", "success"] }, 1, 0] },
        },
        totalPromptTokens: { $sum: "$promptTokens" },
        totalCompletionTokens: { $sum: "$completionTokens" },
        totalTokens: { $sum: "$totalTokens" },
        totalCost: { $sum: "$estimatedCost" },
        averageResponseTime: { $avg: "$responseTime" },
      },
    },
  ]);

  return stats[0] || {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    totalPromptTokens: 0,
    totalCompletionTokens: 0,
    totalTokens: 0,
    totalCost: 0,
    averageResponseTime: 0,
  };
};

// Static method to get daily usage breakdown
aiUsageSchema.statics.getDailyBreakdown = async function (startDate, endDate) {
  return await this.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        requests: { $sum: 1 },
        totalTokens: { $sum: "$totalTokens" },
        totalCost: { $sum: "$estimatedCost" },
      },
    },
    { $sort: { _id: 1 } },
  ]);
};

// Static method to get model breakdown
aiUsageSchema.statics.getModelBreakdown = async function (filter = {}) {
  return await this.aggregate([
    { $match: filter },
    {
      $group: {
        _id: { provider: "$provider", model: "$model" },
        requests: { $sum: 1 },
        totalTokens: { $sum: "$totalTokens" },
        totalCost: { $sum: "$estimatedCost" },
      },
    },
    { $sort: { totalCost: -1 } },
  ]);
};

const AiUsage = mongoose.model("AiUsage", aiUsageSchema);

export default AiUsage;
