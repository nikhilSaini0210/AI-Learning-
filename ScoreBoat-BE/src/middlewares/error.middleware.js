import config from "../config/index.js";
import logger from "../utils/logger.js";

const errorHandler = (err, req, res, next) => {
  console.error("❌ ERROR:", {
    message: err.message,
    stack: err.stack,
    name: err.name,
    code: err.code,
    path: req.path,
    method: req.method,
    body: req.body,
  });

  const status = err.status || 500;
  const code = err.code || "INTERNAL_ERROR";

  const message =
    status >= 500 && config.env === "production"
      ? "An unexpected error occurred. Please try again later."
      : err.message || "Internal Server Error";

  const meta = {
    path: req.originalUrl,
    method: req.method,
    requestId: req.requestId || null,
  };

  if (status >= 500) {
    logger.error(
      "%s %s %o %s",
      req.method,
      req.originalUrl,
      meta,
      err.stack || err.message || err
    );
  } else {
    logger.info("%s %s %o %s", req.method, req.originalUrl, meta, err.message);
  }

  const payload = {
    success: false,
    error: {
      message,
      code,
      details: err.details || null,
    },
  };

  res.status(status).json(payload);
};

export default errorHandler;
