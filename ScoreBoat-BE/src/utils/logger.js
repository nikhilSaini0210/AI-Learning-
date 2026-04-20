import { createLogger, format, transports } from "winston";
import config from "../config/index.js";

const logger = createLogger({
  level: config.env === "production" ? "info" : "debug",
  format: format.combine(
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    format.errors({ stack: true }),
    format.splat(),
    format.json()
  ),
  defaultMeta: { service: "user-service" },
  transports: [new transports.Console()],
});

export default logger;
