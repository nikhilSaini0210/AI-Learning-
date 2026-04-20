import http from "k6/http";
import { check, sleep } from "k6";
import { BASE_URL, API_PREFIX, HEADERS, THRESHOLDS } from "../helpers/config.js";
import { login, authHeaders } from "../helpers/auth.js";

export const options = {
  scenarios: {
    exam_flow: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "1m", target: 2000 },
        { duration: "5m", target: 10000 },
        { duration: "2m", target: 10000 },
        { duration: "2m", target: 0 },
      ],
    },
  },
  thresholds: THRESHOLDS,
};

export function setup() {
  // Login once during setup to get a valid token
  const auth = login("loadtest@scoreboat.com", "LoadTest123!");
  return { token: auth?.accessToken };
}

export default function (data) {
  if (!data.token) return;

  const hdr = authHeaders(data.token);

  // 1. Browse courses (cached)
  const coursesRes = http.get(`${BASE_URL}${API_PREFIX}/public/courses`, {
    headers: HEADERS,
    tags: { name: "GET /public/courses" },
  });

  check(coursesRes, {
    "courses status 200": (r) => r.status === 200,
  });

  sleep(0.3);

  // 2. Browse exams for a course
  const examsRes = http.get(
    `${BASE_URL}${API_PREFIX}/public/exams?courseId=UPSC`,
    { headers: HEADERS, tags: { name: "GET /public/exams" } },
  );

  check(examsRes, {
    "exams status 200": (r) => r.status === 200,
  });

  sleep(0.3);

  // 3. Browse subjects
  const subjectsRes = http.get(
    `${BASE_URL}${API_PREFIX}/public/subjects?examId=UPSC-CSE`,
    { headers: HEADERS, tags: { name: "GET /public/subjects" } },
  );

  check(subjectsRes, {
    "subjects status 200": (r) => r.status === 200,
  });

  sleep(0.3);

  // 4. Check exam eligibility
  const eligRes = http.get(
    `${BASE_URL}${API_PREFIX}/exam/check-eligibility?mode=practice`,
    { headers: hdr, tags: { name: "GET /exam/check-eligibility" } },
  );

  check(eligRes, {
    "eligibility check ok": (r) => r.status === 200 || r.status === 403,
  });

  sleep(0.5);

  // 5. Get recent results
  const recentRes = http.get(
    `${BASE_URL}${API_PREFIX}/exam/recent?limit=5`,
    { headers: hdr, tags: { name: "GET /exam/recent" } },
  );

  check(recentRes, {
    "recent results ok": (r) => r.status === 200,
  });

  sleep(0.5);

  // 6. Get leaderboard (cached)
  const leaderRes = http.get(
    `${BASE_URL}${API_PREFIX}/exam/leaderboard?exam=UPSC-CSE`,
    { headers: hdr, tags: { name: "GET /exam/leaderboard" } },
  );

  check(leaderRes, {
    "leaderboard ok": (r) => r.status === 200,
  });

  sleep(1);
}
