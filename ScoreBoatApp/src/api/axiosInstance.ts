import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { useAuthStore, useUiStore } from '../store';
import {
  API_BASE_URL,
  AUTH_BYPASS,
  CSRF_METHODS,
  CsrfMethod,
} from './constants';
import {
  ApiError,
  BackendErrorResponse,
  QueueEntry,
  RetryConfig,
} from './interface';
import { fetchCsrfToken, invalidateCsrf } from './csrf';
import { needsRefresh } from '../core/token';
import { Config } from '../constants';

let isRefreshing = false;
let queue: QueueEntry[] = [];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const auth = () => useAuthStore.getState();
const ui = () => useUiStore.getState();
const isBypass = (url: string) => AUTH_BYPASS.some(r => url.includes(r));
const isCsrf = (m: string): m is CsrfMethod =>
  (CSRF_METHODS as readonly string[]).includes(m);
const flushQueue = (err: unknown) => {
  queue.forEach(({ resolve, reject }) => (err ? reject(err) : resolve()));
  queue = [];
};

const isRealAuth = (e: AxiosError<BackendErrorResponse>): boolean => {
  if (e.response?.status !== 401) return false;
  return !['CSRF_INVALID', 'VALIDATION_ERROR', 'EBADCSRFTOKEN'].includes(
    e.response?.data?.error?.code ?? '',
  );
};

const enrich = (
  e: AxiosError<BackendErrorResponse>,
  extra: Partial<ApiError>,
): ApiError => {
  const apiError = e.response?.data?.error;
  const apiSuccess = e.response?.data?.success;

  const enriched = e as ApiError;
  enriched.success = apiSuccess ?? false;
  enriched.userMessage =
    extra.userMessage ??
    apiError?.message ??
    e.message ??
    'An unexpected error occurred.';
  enriched.code = extra.code ?? apiError?.code;
  enriched.details = extra.details ?? apiError?.details;
  enriched.status = extra.status ?? e.response?.status;
  enriched.isNetworkError = extra.isNetworkError;
  enriched.isRateLimited = extra.isRateLimited;
  enriched.isServerError = extra.isServerError;
  enriched.retryAfter = extra.retryAfter;

  return enriched;
};

export const handleLogout = (): void => {
  isRefreshing = false;
  queue = [];
  invalidateCsrf();
  auth().clearSession();
};

const proactiveRefresh = async (url: string): Promise<void> => {
  if (isBypass(url) || isRefreshing) return;

  const { accessToken, refreshToken } = auth();
  if (!refreshToken || !needsRefresh(accessToken)) return;

  isRefreshing = true;
  try {
    const csrfToken = await fetchCsrfToken();
    const { data } = await axios.post<{ accessToken?: string }>(
      `${API_BASE_URL}${Config.api.authEndpoints.refresh}`,
      {},
      { headers: { 'X-CSRF-Token': csrfToken } },
    );
    if (data?.accessToken) {
      auth().setAccessToken(data.accessToken);
    }
    invalidateCsrf();
    await fetchCsrfToken();
    isRefreshing = false;
    flushQueue(null);
  } catch (err) {
    isRefreshing = false;
    flushQueue(err);
    handleLogout();
    throw new Error('Session expired.');
  }
};

// ─── Axios instance ───────────────────────────────────────────────────────────

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: Config.api.timeout,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

// ─── Request interceptor ──────────────────────────────────────────────────────

api.interceptors.request.use(
  async (cfg: InternalAxiosRequestConfig) => {
    const url = cfg.url ?? '';
    const m = cfg.method?.toLowerCase() ?? '';

    if (!isBypass(url)) {
      const { accessToken } = auth();
      cfg.headers.Authorization = `Bearer ${accessToken}`;
    }

    await proactiveRefresh(url);

    if (!isBypass(url)) {
      const { accessToken } = auth();
      cfg.headers.Authorization = `Bearer ${accessToken}`;
    }

    if (isCsrf(m) && !isBypass(url)) {
      try {
        cfg.headers['X-CSRF-Token'] = await fetchCsrfToken();
      } catch {
        console.warn('[CSRF] attach failed:', url);
      }
    }

    return cfg;
  },
  (e: unknown) => Promise.reject(e),
);

// ─── Response interceptor ─────────────────────────────────────────────────────

api.interceptors.response.use(
  (r: AxiosResponse) => r,

  async (error: AxiosError<BackendErrorResponse>) => {
    const orig = error.config as RetryConfig | undefined;

    // ── No response ────────────────────────────────────────────────────────────
    if (!error.response) {
      return Promise.reject(
        enrich(error, {
          userMessage:
            error.code === 'ECONNABORTED'
              ? 'Request timed out.'
              : 'Network error.',
          isNetworkError: true,
        }),
      );
    }

    const { status, data } = error.response;
    const url = orig?.url ?? '';

    // ── CSRF mismatch ──────────────────────────────────────────────────────────
    if (
      status === 403 &&
      (data?.error?.code === 'EBADCSRFTOKEN' ||
        data?.error?.message?.toLowerCase().includes('csrf')) &&
      orig &&
      !orig._csrfRetry
    ) {
      orig._csrfRetry = true;
      invalidateCsrf();
      try {
        orig.headers['X-CSRF-Token'] = await fetchCsrfToken();
        return api(orig);
      } catch {
        return Promise.reject(
          enrich(error, {
            userMessage: 'Security token expired. Please refresh.',
          }),
        );
      }
    }

    // ── 401 ────────────────────────────────────────────────────────────────────
    if (status === 401 && isRealAuth(error)) {
      if (!orig || isBypass(url) || orig._retry) {
        flushQueue(error);
        if (!isBypass(url)) {
          handleLogout();
        }
        return Promise.reject(enrich(error, {}));
      }
      if (isRefreshing)
        return new Promise<AxiosResponse>((resolve, reject) =>
          queue.push({ resolve: () => resolve(api(orig)), reject }),
        );

      orig._retry = true;
      isRefreshing = true;

      try {
        const csrfToken401 = await fetchCsrfToken();
        const { data: rd } = await axios.post<{ accessToken?: string }>(
          `${API_BASE_URL}${Config.api.authEndpoints.refresh}`,
          {},
          { headers: { 'X-CSRF-Token': csrfToken401 } },
        );
        if (rd?.accessToken) auth().setAccessToken(rd.accessToken);
        invalidateCsrf();
        await fetchCsrfToken();
        isRefreshing = false;
        flushQueue(null);
        return api(orig);
      } catch (re) {
        isRefreshing = false;
        flushQueue(re);
        handleLogout();
        return Promise.reject(enrich(error, {}));
      }
    }

    // ── 404 ────────────────────────────────────────────────────────────────────
    if (status === 404)
      return Promise.reject(
        enrich(error, {
          userMessage: data?.error?.message ?? 'Resource not found.',
        }),
      );

    // ── 429 ────────────────────────────────────────────────────────────────────
    if (status === 429) {
      const ra = error.response.headers['retry-after'] as string | undefined;
      ui().showToast({
        type: 'warning',
        message: data?.error?.message
          ? data.error.message
          : ra
          ? `Too many requests. Wait ${ra}s.`
          : 'Too many requests.',
      });
      return Promise.reject(
        enrich(error, {
          userMessage: data?.error?.message
            ? data.error.message
            : ra
            ? `Too many requests. Wait ${ra}s.`
            : 'Too many requests.',
          isRateLimited: true,
          retryAfter: ra,
        }),
      );
    }

    // ── 5xx ────────────────────────────────────────────────────────────────────
    if (status >= 500)
      return Promise.reject(
        enrich(error, {
          userMessage: 'Server error. Please try again later.',
          isServerError: true,
        }),
      );

    return Promise.reject(
      enrich(error, {
        userMessage: data?.error?.message ?? 'An unexpected error occurred.',
      }),
    );
  },
);

export default api;
