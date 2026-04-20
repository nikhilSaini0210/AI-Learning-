import http from "k6/http";
import { check, sleep } from "k6";
import { BASE_URL, API_PREFIX, HEADERS, THRESHOLDS } from "../helpers/config.js";

export const options = {
  scenarios: {
    spike: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "30s", target: 100 },     // warm up
        { duration: "30s", target: 100000 },  // spike to 100K
        { duration: "1m", target: 100000 },   // hold at peak
        { duration: "30s", target: 100 },     // cool down
        { duration: "1m", target: 100 },      // recovery
        { duration: "30s", target: 0 },       // ramp down
      ],
    },
  },
  thresholds: {
    http_req_duration: ["p(95)<2000", "p(99)<5000"], // relaxed for spike
    http_req_failed: ["rate<0.01"], // < 1% error rate during spike
  },
};

export default function () {
  // Hit the most-cached endpoint to test pure throughput
  const res = http.get(`${BASE_URL}${API_PREFIX}/public/courses`, {
    headers: HEADERS,
    tags: { name: "GET /public/courses (spike)" },
  });

  check(res, {
    "spike response ok": (r) => r.status === 200 || r.status === 429,
  });

  // Health check under load
  const health = http.get(`${BASE_URL}${API_PREFIX}/health`, {
    tags: { name: "GET /health (spike)" },
  });

  check(health, {
    "health ok under spike": (r) => r.status === 200,
  });

  sleep(0.1);
}
