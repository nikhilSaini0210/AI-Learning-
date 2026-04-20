import { Router } from "express";
import mongoose from "mongoose";
import { redisClient } from "../utils/redisClient.js";
import { register } from "../utils/metrics.js";
import logger from "../utils/logger.js";

const router = Router();

// GET /api/v1/health — component status
router.get("/health", async (req, res) => {
  const checks = {};
  const start = Date.now();

  // MongoDB
  try {
    const state = mongoose.connection.readyState;
    checks.mongodb = {
      status: state === 1 ? "healthy" : "unhealthy",
      readyState: state,
    };
    if (state === 1) {
      const admin = mongoose.connection.db.admin();
      const serverStatus = await admin.serverStatus();
      const pool = serverStatus.connections;
      checks.mongodb.connections = {
        current: pool?.current,
        available: pool?.available,
        totalCreated: pool?.totalCreated,
      };
    }
  } catch (err) {
    checks.mongodb = { status: "unhealthy", error: err.message };
  }

  // Redis
  try {
    const pong = await redisClient.ping();
    checks.redis = { status: pong === "PONG" ? "healthy" : "unhealthy" };
  } catch (err) {
    checks.redis = { status: "unhealthy", error: err.message };
  }

  const overall = Object.values(checks).every((c) => c.status === "healthy");
  const responseTime = Date.now() - start;

  res.status(overall ? 200 : 503).json({
    status: overall ? "healthy" : "degraded",
    uptime: process.uptime(),
    responseTime: `${responseTime}ms`,
    pid: process.pid,
    memory: {
      rss: Math.round(process.memoryUsage().rss / 1024 / 1024) + "MB",
      heapUsed:
        Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + "MB",
    },
    checks,
  });
});

// GET /metrics — Prometheus scrape endpoint
router.get("/metrics", async (req, res) => {
  try {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    logger.error("Metrics generation error:", err.message);
    res.status(500).end();
  }
});

export default router;
