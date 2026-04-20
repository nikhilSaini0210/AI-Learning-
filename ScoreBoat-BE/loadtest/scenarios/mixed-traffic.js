import http from "k6/http";
import { check, sleep, group } from "k6";
import { BASE_URL, API_PREFIX, HEADERS, THRESHOLDS } from "../helpers/config.js";
import { login, authHeaders } from "../helpers/auth.js";

/*
  Traffic distribution (realistic):
    40% browse (courses, exams — cached reads)
    25% take exam (read + write)
    15% auth operations
    10% AI generation
     5% payment flow
     5% admin operations
*/

export const options = {
  scenarios: {
    browse: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "2m", target: 20000 },
        { duration: "10m", target: 20000 },
        { duration: "3m", target: 0 },
      ],
      exec: "browse",
    },
    exam: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "2m", target: 12500 },
        { duration: "10m", target: 12500 },
        { duration: "3m", target: 0 },
      ],
      exec: "examFlow",
    },
    auth: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "2m", target: 7500 },
        { duration: "10m", target: 7500 },
        { duration: "3m", target: 0 },
      ],
      exec: "authFlow",
    },
    ai: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "2m", target: 5000 },
        { duration: "10m", target: 5000 },
        { duration: "3m", target: 0 },
      ],
      exec: "aiGenerate",
    },
    payment: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "2m", target: 2500 },
        { duration: "10m", target: 2500 },
        { duration: "3m", target: 0 },
      ],
      exec: "paymentFlow",
    },
  },
  thresholds: THRESHOLDS,
};

export function setup() {
  const auth = login("loadtest@scoreboat.com", "LoadTest123!");
  return { token: auth?.accessToken };
}

// 40% — Browse catalog (public, cached)
export function browse() {
  const res = http.get(`${BASE_URL}${API_PREFIX}/public/courses`, {
    headers: HEADERS,
    tags: { name: "GET /public/courses" },
  });
  check(res, { "browse ok": (r) => r.status === 200 });
  sleep(Math.random() * 2 + 0.5);

  const exams = http.get(
    `${BASE_URL}${API_PREFIX}/public/exams?courseId=UPSC`,
    { headers: HEADERS, tags: { name: "GET /public/exams" } },
  );
  check(exams, { "exams ok": (r) => r.status === 200 });
  sleep(Math.random() * 2 + 0.5);
}

// 25% — Exam flow (authenticated reads)
export function examFlow(data) {
  if (!data.token) return;
  const hdr = authHeaders(data.token);

  const recent = http.get(`${BASE_URL}${API_PREFIX}/exam/recent?limit=5`, {
    headers: hdr,
    tags: { name: "GET /exam/recent" },
  });
  check(recent, { "recent ok": (r) => r.status === 200 });
  sleep(1);

  const lb = http.get(
    `${BASE_URL}${API_PREFIX}/exam/leaderboard?exam=UPSC-CSE`,
    { headers: hdr, tags: { name: "GET /exam/leaderboard" } },
  );
  check(lb, { "leaderboard ok": (r) => r.status === 200 });
  sleep(1);
}

// 15% — Auth operations
export function authFlow() {
  const res = http.post(
    `${BASE_URL}${API_PREFIX}/auth/login`,
    JSON.stringify({
      email: `loadtest+${__VU}@scoreboat.com`,
      password: "LoadTest123!",
    }),
    { headers: HEADERS, tags: { name: "POST /auth/login" } },
  );
  check(res, { "login ok": (r) => r.status === 200 || r.status === 429 });
  sleep(2);
}

// 10% — AI generation
export function aiGenerate(data) {
  if (!data.token) return;
  const hdr = authHeaders(data.token);

  const res = http.post(
    `${BASE_URL}${API_PREFIX}/generate/questions`,
    JSON.stringify({
      subject: "History",
      topic: "Modern India",
      count: 5,
      difficulty: "medium",
    }),
    { headers: hdr, tags: { name: "POST /generate/questions" } },
  );
  check(res, {
    "ai ok": (r) => r.status === 200 || r.status === 429,
  });
  sleep(3);
}

// 5% — Payment flow (read-only check)
export function paymentFlow(data) {
  if (!data.token) return;
  const hdr = authHeaders(data.token);

  const plans = http.get(`${BASE_URL}${API_PREFIX}/public/plans`, {
    headers: HEADERS,
    tags: { name: "GET /public/plans" },
  });
  check(plans, { "plans ok": (r) => r.status === 200 });
  sleep(1);

  const payments = http.get(
    `${BASE_URL}${API_PREFIX}/payment/user/payments?limit=5`,
    { headers: hdr, tags: { name: "GET /payment/user/payments" } },
  );
  check(payments, { "payments ok": (r) => r.status === 200 });
  sleep(2);
}
