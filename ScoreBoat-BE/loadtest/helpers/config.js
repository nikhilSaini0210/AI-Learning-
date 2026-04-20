export const BASE_URL = __ENV.BASE_URL || "http://localhost:4000";
export const API_PREFIX = "/api/v1";

export const THRESHOLDS = {
  http_req_duration: ["p(95)<500", "p(99)<1000"],
  http_req_failed: ["rate<0.001"], // < 0.1% error rate
  http_reqs: ["rate>100"], // at least 100 RPS
};

export const HEADERS = {
  "Content-Type": "application/json",
};
