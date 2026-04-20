import mongoose from "mongoose";
import config from "./src/config/index.js";
import connectDB from "./src/config/dp.js";
import logger from "./src/utils/logger.js";
import { redisClient } from "./src/utils/redisClient.js";
import { registerAllWorkers, getAllQueues } from "./src/cron/registerWorkers.js";

const start = async () => {
  logger.info(`Bull worker process ${process.pid} starting`);

  await connectDB(config.mongoURI);

  registerAllWorkers();

  logger.info("Bull worker process ready and consuming jobs");
};

const shutdown = async (signal) => {
  logger.info(`Worker received ${signal}, shutting down gracefully...`);

  const queues = getAllQueues();

  // Close all queues (finishes current jobs)
  await Promise.all(
    queues.map((q) =>
      q.close(10000).catch((err) =>
        logger.error(`Error closing queue ${q.name}: ${err.message}`),
      ),
    ),
  );
  logger.info("All queues closed");

  await redisClient.quit().catch(() => {});
  await mongoose.connection.close().catch(() => {});

  logger.info("Worker shutdown complete");
  process.exit(0);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("uncaughtException", (err) => {
  logger.error("Worker uncaught exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  const message = reason?.message || reason?.toString() || "Unknown rejection";
  logger.error("Worker unhandled rejection:", message);
});

start().catch((err) => {
  logger.error("Worker failed to start:", err);
  process.exit(1);
});
