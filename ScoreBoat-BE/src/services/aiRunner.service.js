import Groq from "groq-sdk";
import config from "../config/index.js";
import logger from "../utils/logger.js";
import AppError from "../utils/AppError.js";
import AiUsage from "../models/AiUsage.js";
import { ERRORS } from "../utils/errorUtils.js";

const groq = new Groq({
  apiKey: config.ai.apiKey,
});

const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("AI_TIMEOUT")), ms),
    ),
  ]);

const runAiWithGroq = async (prompt, options = {}) => {
  const { userId = null, userEmail = null, requestType = "other" } = options;
  const startTime = Date.now();
  let usageRecord = null;

  try {
    logger.info("AI → Groq started");

    const completion = await withTimeout(
      groq.chat.completions.create({
        model: config.ai.model,
        messages: [
          {
            role: "system",
            content:
              "You are an expert competitive exam question setter. Respond ONLY in valid JSON.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 2000,
        response_format: { type: "json_object" },
      }),
      30000,
    );

    const duration = Date.now() - startTime;
    logger.info(`AI → Groq success (${duration}ms)`);

    // Extract usage data from completion
    const usage = completion.usage || {};
    const promptTokens = usage.prompt_tokens || 0;
    const completionTokens = usage.completion_tokens || 0;
    const totalTokens = usage.total_tokens || promptTokens + completionTokens;

    // Calculate estimated cost
    const estimatedCost = AiUsage.calculateCost(
      "groq",
      config.ai.model,
      promptTokens,
      completionTokens,
    );

    // Log usage to database (async, don't wait)
    usageRecord = AiUsage.create({
      userId,
      userEmail,
      provider: "groq",
      model: config.ai.model,
      promptTokens,
      completionTokens,
      totalTokens,
      requestType,
      responseTime: duration,
      status: "success",
      estimatedCost,
    }).catch((err) => {
      logger.error("Failed to log AI usage:", err);
    });

    logger.info(
      `AI → Tokens: ${totalTokens} (prompt: ${promptTokens}, completion: ${completionTokens}), Cost: $${estimatedCost.toFixed(6)}`,
    );

    return completion.choices?.[0]?.message?.content || "";
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMsg = error?.message || error;
    logger.error("Groq failed: %o", errorMsg);

    // Log failed request
    AiUsage.create({
      userId,
      userEmail,
      provider: "groq",
      model: config.ai.model,
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      requestType,
      responseTime: duration,
      status: errorMsg.includes("AI_TIMEOUT") ? "timeout" : "error",
      errorMessage: errorMsg,
      estimatedCost: 0,
    }).catch((err) => {
      logger.error("Failed to log AI usage error:", err);
    });

    if (errorMsg.includes("AI_TIMEOUT")) {
      throw new AppError(
        ERRORS.AI_TIMEOUT.message,
        ERRORS.AI_TIMEOUT.status,
        ERRORS.AI_TIMEOUT.code,
      );
    }

    if (errorMsg.includes("rate_limit")) {
      throw new AppError(
        ERRORS.AI_LIMIT_EXCEEDED.message,
        ERRORS.AI_LIMIT_EXCEEDED.status,
        ERRORS.AI_LIMIT_EXCEEDED.code,
      );
    }

    throw error;
  }
};

export default { runAiWithFallback: runAiWithGroq };
