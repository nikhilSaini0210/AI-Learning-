import http from "k6/http";
import { check, sleep } from "k6";
import { BASE_URL, API_PREFIX, HEADERS, THRESHOLDS } from "../helpers/config.js";

export const options = {
  scenarios: {
    auth_flow: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "1m", target: 1000 },
        { duration: "3m", target: 5000 },
        { duration: "1m", target: 0 },
      ],
    },
  },
  thresholds: THRESHOLDS,
};

export default function () {
  // 1. Login
  const loginRes = http.post(
    `${BASE_URL}${API_PREFIX}/auth/login`,
    JSON.stringify({
      email: `loadtest+${__VU}@scoreboat.com`,
      password: "LoadTest123!",
    }),
    { headers: HEADERS, tags: { name: "POST /auth/login" } },
  );

  check(loginRes, {
    "login status 200": (r) => r.status === 200,
    "login has token": (r) => {
      try {
        return JSON.parse(r.body).data?.accessToken !== undefined;
      } catch {
        return false;
      }
    },
  });

  if (loginRes.status !== 200) {
    sleep(1);
    return;
  }

  const token = JSON.parse(loginRes.body).data.accessToken;
  const authHdr = { ...HEADERS, Authorization: `Bearer ${token}` };

  sleep(0.5);

  // 2. Get profile
  const profileRes = http.get(`${BASE_URL}${API_PREFIX}/user/me`, {
    headers: authHdr,
    tags: { name: "GET /user/me" },
  });

  check(profileRes, {
    "profile status 200": (r) => r.status === 200,
  });

  sleep(0.5);

  // 3. Refresh token
  const refreshRes = http.post(
    `${BASE_URL}${API_PREFIX}/auth/refresh`,
    null,
    { headers: authHdr, tags: { name: "POST /auth/refresh" } },
  );

  check(refreshRes, {
    "refresh status 200": (r) => r.status === 200,
  });

  sleep(1);
}
