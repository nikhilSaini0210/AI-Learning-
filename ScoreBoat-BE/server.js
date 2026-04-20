import cluster from "node:cluster";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import cookieParser from "cookie-parser";
import csurf from "csurf";
import mongoose from "mongoose";
import path from "path";

import logger from "./src/utils/logger.js";

import config from "./src/config/index.js";
import connectDB from "./src/config/dp.js";
import { redisClient } from "./src/utils/redisClient.js";

import requestId from "./src/middlewares/requestId.middleware.js";
import metricsMiddleware from "./src/middlewares/metrics.middleware.js";
import { generalLimiter } from "./src/middlewares/rateLimiter.middleware.js";
import errorHandler from "./src/middlewares/error.middleware.js";
import sanitizer from "./src/middlewares/sanitize.middleware.js";
import healthRoutes from "./src/routes/health.routes.js";
import paginationLimit from "./src/middlewares/paginationLimit.middleware.js";

import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import aiRoutes from "./src/routes/ai.routes.js";
import examResultRoutes from "./src/routes/examResult.routes.js";
import bookmarkRoutes from "./src/routes/bookmarks.routes.js";
import couponRoutes from "./src/routes/coupon.routes.js";

//<============ ADMIN =============================>
import adminCred from "./src/admin-routes/adminCred.routes.js";
import adminUsers from "./src/admin-routes/user.routes.js";
import adminCourses from "./src/admin-routes/course.routes.js";
import adminExams from "./src/admin-routes/exam.routes.js";
import adminSubjects from "./src/admin-routes/subject.routes.js";
import adminModes from "./src/admin-routes/mode.routes.js";
import adminPayments from "./src/admin-routes/payment.routes.js";
import adminSubscriptions from "./src/admin-routes/subscription.routes.js";
import adminDashboard from "./src/admin-routes/dashboard.routes.js";
import adminPlans from "./src/admin-routes/plan.routes.js";
import adminAiUsage from "./src/admin-routes/aiUsage.routes.js";
import adminQuestionBank from "./src/admin-routes/questionBank.routes.js";
import adminEmailCampaigns from "./src/admin-routes/emailCampaign.routes.js";
import adminMobileCampaigns from "./src/admin-routes/mobileCampaign.routes.js";
import adminCoupons from "./src/admin-routes/coupon.routes.js";

//<============ PAYMENT ========================>
import paymentRoutes from "./src/routes/payment.routes.js";

//<============ PUBLIC ROUTES ===================>
import publicRoutes from "./src/public/public.routes.js";
import promoRoutes from "./src/routes/promo.routes.js";

//<============ CRON JOB ========================>
// import { initializeBlockCleanup } from "./src/cron/userBlockCleanup/initialize.js";
// import { shutdownBlockCleanup } from "./src/cron/userBlockCleanup/shutdown.js";
// import { shutdownPaymentScheduler } from "./src/cron/paymentScheduler/shutdown.js";
// import { shutdownSubscription } from "./src/cron/SubscriptionScheduler/shutdown.js";
// import { initializeTopicIndexScheduler } from "./src/cron/topicIndexScheduler/initialize.js";
// import { shutdownTopicIndexScheduler } from "./src/cron/topicIndexScheduler/shutdown.js";
// import { initializeSubscriptionJobs } from "./src/cron/SubscriptionScheduler/initialize.js";
// import { initializeScheduledPaymentReminderJobs } from "./src/cron/paymentScheduler/initialize.js";

const app = express();

app.set("trust proxy", 1);

app.use(requestId);
app.use(metricsMiddleware);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression({ threshold: 1024, level: 1 }));

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);

      if (config.cors.allowedOrigin.includes(origin)) {
        return cb(null, true);
      }

      logger.warn(`CORS blocked origin: ${origin}`);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-CSRF-TOKEN",
      "X-CSRF-Token",
    ],
    exposedHeaders: ["Set-Cookie"],
  }),
);
app.use(
  `${config.apiPrefix}/payment/webhook`,
  express.raw({ type: "application/json" }),
);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());
app.use(sanitizer);
app.use(
  "/assets",
  express.static(path.join(process.cwd(), "src/assets"), {
    setHeaders: (res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    },
  }),
);

// Health & metrics — before CSRF/auth
app.use(`${config.apiPrefix}`, healthRoutes);
app.use(healthRoutes); // /metrics at root

const csrfProtection = csurf({
  cookie: {
    key: "_csrf",
    httpOnly: true,
    secure: config.csrf.secure,
    sameSite: config.csrf.sameSite,
    path: "/",
    maxAge: 3600000,
  },
  ignoreMethods: ["GET", "HEAD", "OPTIONS"],
});

app.get(`${config.apiPrefix}/csrf-token`, csrfProtection, (req, res) => {
  const token = req.csrfToken();

  logger.info("CSRF token generated", { token });

  res.json({
    csrfToken: token,
    cookieSet: !!req.cookies._csrf,
  });
});

app.use((req, res, next) => {
  const skipCsrfPaths = [
    `${config.apiPrefix}/auth/login`,
    `${config.apiPrefix}/auth/register`,
    `${config.apiPrefix}/auth/mobile/register`,
    `${config.apiPrefix}/csrf-token`,
    `${config.apiPrefix}/auth/campaign/magic-login`,
  ];

  if (skipCsrfPaths.some((path) => req.path === path)) {
    return next();
  }

  csrfProtection(req, res, next);
});

app.use((req, res, next) => {
  if (req.path.startsWith(`${config.apiPrefix}/auth`)) return next();
  generalLimiter(req, res, next);
});

// <============== USER APIS ==============>
app.use(`${config.apiPrefix}/auth`, authRoutes);
app.use(`${config.apiPrefix}/user`, userRoutes);
app.use(`${config.apiPrefix}/exam`, examResultRoutes);
app.use(`${config.apiPrefix}/generate`, aiRoutes);
app.use(`${config.apiPrefix}/bookmark`, bookmarkRoutes);
app.use(`${config.apiPrefix}/coupon`, couponRoutes);
app.use(`${config.apiPrefix}/promo`, promoRoutes);

// <========== PAYMENT API ======================>
app.use(`${config.apiPrefix}/payment`, paymentRoutes);
app.use(
  `${config.apiPrefix}/invoices`,
  express.static(path.join(process.cwd(), "invoices")),
);

// <===============  ADMIN APIS ========================>
app.use(`${config.apiPrefix}/admin`, paginationLimit);
app.use(`${config.apiPrefix}/admin`, adminCred);
app.use(`${config.apiPrefix}/admin`, adminUsers);
app.use(`${config.apiPrefix}/admin`, adminCourses);
app.use(`${config.apiPrefix}/admin`, adminExams);
app.use(`${config.apiPrefix}/admin`, adminSubjects);
app.use(`${config.apiPrefix}/admin`, adminModes);
app.use(`${config.apiPrefix}/admin`, adminPayments);
app.use(`${config.apiPrefix}/admin`, adminSubscriptions);
app.use(`${config.apiPrefix}/admin`, adminDashboard);
app.use(`${config.apiPrefix}/admin`, adminPlans);
app.use(`${config.apiPrefix}/admin`, adminAiUsage);
app.use(`${config.apiPrefix}/admin`, adminQuestionBank);
app.use(`${config.apiPrefix}/admin`, adminEmailCampaigns);
app.use(`${config.apiPrefix}/admin`, adminMobileCampaigns);
app.use(`${config.apiPrefix}/admin`, adminCoupons);

// <============== PUBLIC API =====================>
app.use(`${config.apiPrefix}/public`, publicRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "user auth backend",
    version: "1.0.0",
    details: "Working successfully!!",
  });
});

app.use(errorHandler);

const gracefulShutdown = async (signal) => {
  logger.info(`Received ${signal}. Shutting down gracefully...`);
  const forceTimer = setTimeout(() => {
    logger.warn("Forcing shutdown after 30s timeout");
    process.exit(1);
  }, 30000);
  forceTimer.unref();

  try {
    // 1. Stop accepting new connections
    if (server) {
      await new Promise((resolve) => server.close(resolve));
      logger.info("HTTP server closed — no new connections");
    }

    // 2. Close Bull queues (finish in-flight jobs)
    await Promise.allSettled([
      // shutdownBlockCleanup(),
      // shutdownPaymentScheduler(),
      // shutdownSubscription(),
      // shutdownTopicIndexScheduler(),
    ]);
    logger.info("Bull queues closed");

    // 3. Close Redis
    await redisClient.quit().catch(() => {});
    logger.info("Redis connection closed");

    // 4. Close MongoDB
    await mongoose.connection.close();
    logger.info("MongoDB connection closed");

    process.exit(0);
  } catch (error) {
    logger.error("Error during graceful shutdown:", error);
    process.exit(1);
  }
};

process.on("uncaughtException", (error) => {
  logger.error("UNCAUGHT EXCEPTION! Shutting down...", error);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  const message = reason?.message || reason?.toString() || "Unknown rejection";
  logger.error("UNHANDLED REJECTION (non-fatal):", message);
});

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

let server;

const start = async () => {
  try {
    // Validate critical configuration
    logger.info("🔍 Validating server configuration...");

    await connectDB(config.mongoURI);

    // Initialize cron/scheduler jobs only in primary process (or single-process mode)
    const isPrimary = !cluster.isWorker;
    if (isPrimary) {
      // try {
      //   await initializeBlockCleanup();
      //   logger.info("Block cleanup system initialized ✅");
      // } catch (blockCleanupError) {
      //   logger.error(
      //     "Block cleanup initialization failed:",
      //     blockCleanupError.message,
      //   );
      //   logger.warn("⚠️  Server will continue WITHOUT automated user unblocking");
      // }

      // try {
      //   await initializeSubscriptionJobs();
      //   logger.info("Subscription system initialized ✅");
      // } catch (subscriptionError) {
      //   logger.error(
      //     "Subscription initialization failed:",
      //     subscriptionError.message,
      //   );
      //   logger.warn(
      //     "⚠️  Server will continue WITHOUT automated user subscription",
      //   );
      // }

      // try {
      //   await initializeScheduledPaymentReminderJobs();
      //   logger.info("Payment reminder scheduler initialized ✅");
      // } catch (paymentReminderError) {
      //   logger.error(
      //     "Payment reminder scheduler initialization failed:",
      //     paymentReminderError.message,
      //   );
      //   logger.warn(
      //     "⚠️  Server will continue WITHOUT automated payment reminders",
      //   );
      // }

      try {
        await initializeTopicIndexScheduler();
        logger.info("Topic index scheduler initialized ✅");
      } catch (topicIndexError) {
        logger.error(
          "Topic index scheduler initialization failed:",
          topicIndexError.message,
        );
        logger.warn(
          "⚠️  Server will continue WITHOUT nightly topic index rebuild",
        );
      }

      logger.info("Primary process — cron/scheduler initialization point");
    } else {
      logger.info(`Worker ${process.pid} — skipping cron initialization`);
    }

    server = app.listen({ port: config.port, host: "0.0.0.0" }, (err, addr) => {
      if (err) {
        logger.error("Error starting server:", err);
        process.exit(1);
      } else {
        logger.info(`Server running at http://localhost:${config.port}`);
      }
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        logger.error(`❌ Port ${config.port} is already in use`);
      } else {
        logger.error("❌ Server error:", error);
      }
      process.exit(1);
    });
  } catch (error) {
    logger.error("Failed to start server", error);
    process.exit(1);
  }
};

start();
