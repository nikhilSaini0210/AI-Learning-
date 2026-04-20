import client from "prom-client";

// Collect default Node.js metrics (event loop lag, heap, GC, etc.)
client.collectDefaultMetrics({ prefix: "scoreboat_" });

// ── HTTP metrics ──────────────────────────────────────────────

export const httpRequestDuration = new client.Histogram({
  name: "scoreboat_http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

export const httpRequestsTotal = new client.Counter({
  name: "scoreboat_http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
});

// ── Cache metrics ─────────────────────────────────────────────

export const cacheHitsTotal = new client.Counter({
  name: "scoreboat_redis_cache_hits_total",
  help: "Total Redis cache hits",
  labelNames: ["key_prefix"],
});

export const cacheMissesTotal = new client.Counter({
  name: "scoreboat_redis_cache_misses_total",
  help: "Total Redis cache misses",
  labelNames: ["key_prefix"],
});

// ── Queue metrics ─────────────────────────────────────────────

export const bullQueueDepth = new client.Gauge({
  name: "scoreboat_bull_queue_depth",
  help: "Number of jobs in Bull queue by state",
  labelNames: ["queue_name", "state"],
});

// ── MongoDB pool metrics ──────────────────────────────────────

export const mongoPoolConnections = new client.Gauge({
  name: "scoreboat_mongodb_pool_connections",
  help: "MongoDB connection pool usage",
  labelNames: ["state"],
});

export const register = client.register;
