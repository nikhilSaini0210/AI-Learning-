import cluster from "node:cluster";
import os from "node:os";
import logger from "./src/utils/logger.js";

const WEB_CONCURRENCY = parseInt(process.env.WEB_CONCURRENCY, 10) || os.cpus().length;

if (cluster.isPrimary) {
  logger.info(`Primary ${process.pid} starting ${WEB_CONCURRENCY} worker(s)`);

  for (let i = 0; i < WEB_CONCURRENCY; i++) {
    cluster.fork({ IS_WORKER: "true" });
  }

  cluster.on("exit", (worker, code, signal) => {
    if (signal === "SIGTERM") {
      logger.info(`Worker ${worker.process.pid} terminated gracefully`);
      return;
    }
    logger.warn(
      `Worker ${worker.process.pid} exited (code=${code}, signal=${signal}). Restarting...`,
    );
    cluster.fork({ IS_WORKER: "true" });
  });

  const shutdown = () => {
    logger.info("Primary received shutdown signal, stopping workers...");
    for (const id in cluster.workers) {
      cluster.workers[id].process.kill("SIGTERM");
    }

    setTimeout(() => {
      logger.warn("Forcing primary shutdown after 30s timeout");
      process.exit(1);
    }, 30000).unref();
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
} else {
  logger.info(`Worker ${process.pid} starting`);
  import("./server.js");
}
