import { httpRequestDuration, httpRequestsTotal } from "../utils/metrics.js";

const normalizeRoute = (req) => {
  // Use the matched route pattern if available, else path
  if (req.route?.path) {
    return req.baseUrl + req.route.path;
  }
  // Fallback: collapse IDs to :id for cardinality control
  return req.path.replace(
    /\/[0-9a-fA-F]{24}/g,
    "/:id",
  );
};

const metricsMiddleware = (req, res, next) => {
  // Skip metrics endpoint itself to avoid self-referencing
  if (req.path === "/metrics") return next();

  const end = httpRequestDuration.startTimer();

  res.on("finish", () => {
    const route = normalizeRoute(req);
    const labels = {
      method: req.method,
      route,
      status_code: res.statusCode,
    };
    end(labels);
    httpRequestsTotal.inc(labels);
  });

  next();
};

export default metricsMiddleware;
