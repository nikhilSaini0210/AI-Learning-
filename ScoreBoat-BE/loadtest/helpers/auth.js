import http from "k6/http";
import { BASE_URL, API_PREFIX, HEADERS } from "./config.js";

export function login(email, password) {
  const res = http.post(
    `${BASE_URL}${API_PREFIX}/auth/login`,
    JSON.stringify({ email, password }),
    { headers: HEADERS },
  );

  if (res.status === 200) {
    const body = JSON.parse(res.body);
    return {
      accessToken: body.data?.accessToken,
      sessionId: body.data?.sessionId,
    };
  }

  return null;
}

export function authHeaders(token) {
  return {
    ...HEADERS,
    Authorization: `Bearer ${token}`,
  };
}
