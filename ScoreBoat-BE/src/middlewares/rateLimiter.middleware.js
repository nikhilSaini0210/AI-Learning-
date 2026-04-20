import { RateLimiterRedis } from "rate-limiter-flexible";
import { redisClient } from "../utils/redisClient.js";
import logger from "../utils/logger.js";

// ── Limiter Definitions ───────────────────────────────────────

const generalLimiterInstance = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "rl:general",
  points: 200, // requests
  duration: 60, // per 60 seconds (sliding window)
});

const generalLimiterProInstance = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "rl:general:pro",
  points: 400, // 2x for PRO users
  duration: 60,
});

const authLimiterInstance = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "rl:auth",
  points: 20,
  duration: 15 * 60, // 15 minutes
});

const registerLimiterInstance = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "rl:register",
  points: 5,
  duration: 15 * 60,
});

const resendLimiterInstance = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "rl:resend",
  points: 5,
  duration: 15 * 60,
});

const aiGenerateLimiterInstance = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "rl:ai",
  points: 10,
  duration: 60,
});

const paymentCreateLimiterInstance = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "rl:payment",
  points: 5,
  duration: 60,
});

// ── Rate Limit Key Builder ────────────────────────────────────

const getKey = (req) => {
  const userId = req.user?.id;
  const ip = req.ip;
  return userId ? `${ip}:${userId}` : ip;
};

// ── Response Headers ──────────────────────────────────────────

const setHeaders = (res, rateLimiterRes, maxPoints) => {
  res.setHeader("X-RateLimit-Limit", maxPoints);
  res.setHeader(
    "X-RateLimit-Remaining",
    Math.max(0, Math.floor(rateLimiterRes.remainingPoints)),
  );
  if (rateLimiterRes.msBeforeNext) {
    res.setHeader(
      "Retry-After",
      Math.ceil(rateLimiterRes.msBeforeNext / 1000),
    );
  }
};

// ── Middleware Factory ────────────────────────────────────────

const createLimiter = (limiterInstance, maxPoints, errorMessage) => {
  return async (req, res, next) => {
    try {
      const key = getKey(req);
      const result = await limiterInstance.consume(key);
      setHeaders(res, result, maxPoints);
      next();
    } catch (rateLimiterRes) {
      if (rateLimiterRes instanceof Error) {
        logger.error("Rate limiter error:", rateLimiterRes.message);
        return next(); // fail-open on Redis errors
      }
      setHeaders(res, rateLimiterRes, maxPoints);
      res.status(429).json({
        success: false,
        error: {
          message: errorMessage,
          code: "RATE_LIMIT",
        },
      });
    }
  };
};

// ── Tiered General Limiter ────────────────────────────────────

const generalLimiter = async (req, res, next) => {
  try {
    const key = getKey(req);
    const isPro = req.user?.planType === "PRO";
    const limiter = isPro ? generalLimiterProInstance : generalLimiterInstance;
    const maxPoints = isPro ? 400 : 200;

    const result = await limiter.consume(key);
    setHeaders(res, result, maxPoints);
    next();
  } catch (rateLimiterRes) {
    if (rateLimiterRes instanceof Error) {
      logger.error("Rate limiter error:", rateLimiterRes.message);
      return next();
    }
    const maxPoints = req.user?.planType === "PRO" ? 400 : 200;
    setHeaders(res, rateLimiterRes, maxPoints);
    res.status(429).json({
      success: false,
      error: {
        message:
          "Too many requests from this IP, please try again later.",
        code: "RATE_LIMIT",
      },
    });
  }
};

// ── Exported Limiters ─────────────────────────────────────────

const authLimiter = createLimiter(
  authLimiterInstance,
  20,
  "Too many login attempts, please try again after 15 minutes.",
);

const registerLimiter = createLimiter(
  registerLimiterInstance,
  5,
  "Too many registration attempts, please try again after 15 minutes.",
);

const resendLimiter = createLimiter(
  resendLimiterInstance,
  5,
  "Too many requests, please try again after 15 minutes.",
);

const aiGenerateLimiter = createLimiter(
  aiGenerateLimiterInstance,
  10,
  "AI generation rate limit exceeded. Please try again in a minute.",
);

const paymentCreateLimiter = createLimiter(
  paymentCreateLimiterInstance,
  5,
  "Too many payment requests. Please try again in a minute.",
);

export {
  generalLimiter,
  authLimiter,
  registerLimiter,
  resendLimiter,
  aiGenerateLimiter,
  paymentCreateLimiter,
};
