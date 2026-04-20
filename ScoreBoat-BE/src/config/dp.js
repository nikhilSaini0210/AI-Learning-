import mongoose from "mongoose";
import logger from "../utils/logger.js";

const POOL_MONITOR_INTERVAL_MS = 60_000;

let poolMonitorTimer = null;

const connectDB = async (uri) => {
  const maxPoolSize = parseInt(process.env.MONGO_MAX_POOL_SIZE || "100", 10);
  const minPoolSize = parseInt(process.env.MONGO_MIN_POOL_SIZE || "20", 10);

  const connectionOptions = {
    maxPoolSize,
    minPoolSize,
    serverSelectionTimeoutMS: 30_000,
    socketTimeoutMS: 45_000,
    family: 4,
  };

  try {
    await mongoose.connect(uri, connectionOptions);
    logger.info("MongoDB connected successfully", {
      maxPoolSize,
      minPoolSize,
    });

    setupConnectionEventListeners();
    startPoolMonitoring();
  } catch (error) {
    logger.error("MongoDB connection failed", {
      message: error.message,
      code: error.code,
    });
    process.exit(1);
  }
};

const setupConnectionEventListeners = () => {
  const conn = mongoose.connection;

  conn.on("connected", () => {
    logger.info("MongoDB connection established");
  });

  conn.on("disconnected", () => {
    logger.warn("MongoDB connection lost");
  });

  conn.on("reconnected", () => {
    logger.info("MongoDB reconnected");
  });

  conn.on("error", (err) => {
    logger.error("MongoDB connection error", {
      message: err.message,
      code: err.code,
    });
  });

  conn.on("close", () => {
    logger.info("MongoDB connection closed");
    stopPoolMonitoring();
  });

  const client = conn.getClient();
  if (client) {
    client.on("connectionPoolCreated", (event) => {
      logger.info("MongoDB connection pool created", {
        maxPoolSize: event.options?.maxPoolSize,
        minPoolSize: event.options?.minPoolSize,
      });
    });

    client.on("connectionCreated", () => {
      logger.debug("MongoDB pool: new connection created");
    });

    client.on("connectionClosed", (event) => {
      logger.debug("MongoDB pool: connection closed", {
        reason: event.reason,
      });
    });

    client.on("connectionCheckedOut", () => {
      logger.debug("MongoDB pool: connection checked out");
    });

    client.on("connectionCheckedIn", () => {
      logger.debug("MongoDB pool: connection checked in");
    });

    client.on("connectionPoolCleared", () => {
      logger.warn("MongoDB pool: connection pool cleared");
    });

    client.on("connectionCheckOutFailed", (event) => {
      logger.error("MongoDB pool: connection checkout failed", {
        reason: event.reason,
      });
    });
  }
};

const startPoolMonitoring = () => {
  if (poolMonitorTimer) return;

  poolMonitorTimer = setInterval(() => {
    const conn = mongoose.connection;

    if (conn.readyState !== 1) {
      logger.warn("MongoDB pool monitor: connection not ready", {
        readyState: conn.readyState,
      });
      return;
    }

    const client = conn.getClient();
    if (!client) return;

    const serverDescriptions = client.topology?.s?.description?.servers;
    if (serverDescriptions) {
      for (const [address] of serverDescriptions) {
        const pool = client.topology?.s?.servers?.get(address)?.pool;
        if (pool) {
          logger.info("MongoDB pool utilization", {
            address,
            totalConnectionCount: pool.totalConnectionCount ?? "N/A",
            availableConnectionCount: pool.availableConnectionCount ?? "N/A",
            waitQueueSize: pool.waitQueueSize ?? "N/A",
          });
        }
      }
    }
  }, POOL_MONITOR_INTERVAL_MS);

  if (poolMonitorTimer.unref) {
    poolMonitorTimer.unref();
  }
};

const stopPoolMonitoring = () => {
  if (poolMonitorTimer) {
    clearInterval(poolMonitorTimer);
    poolMonitorTimer = null;
  }
};

export default connectDB;
