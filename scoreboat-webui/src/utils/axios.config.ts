import type {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
  AxiosRequestHeaders,
} from "axios";
import axios from "axios";
import { config } from "../config";
import { ApiError } from "./ApiError";

type RefreshPayload = {
  accessToken?: string;
  token?: string;
  sessionId?: string;
};

function isObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object";
}

function extractNestedData<T = Record<string, unknown>>(
  resp: AxiosResponse<unknown>,
): T | null {
  const d = resp.data;
  if (isObject(d)) {
    const maybeInner = (d as Record<string, unknown>)["data"];
    if (isObject(maybeInner)) return maybeInner as T;
    return d as T;
  }
  return null;
}

function extractApiError(error: AxiosError<unknown>): ApiError {
  const status = error.response?.status ?? 500;
  const respData = (error.response?.data as unknown) ?? {};

  if (isObject(respData) && respData["success"] === false) {
    const errorObj = respData["error"];

    if (isObject(errorObj)) {
      const message = (
        typeof errorObj["message"] === "string"
          ? errorObj["message"]
          : "An error occurred"
      ) as string;
      const code = (
        typeof errorObj["code"] === "string"
          ? errorObj["code"]
          : "UNKNOWN_ERROR"
      ) as string;
      const details = errorObj["details"] ?? null;

      return new ApiError(message, code, details, status);
    }

    const rootMessage = respData["message"];
    if (typeof rootMessage === "string") {
      return new ApiError(rootMessage, "UNKNOWN_ERROR", null, status);
    }
  }

  if (isObject(respData)) {
    const maybeError = respData["error"];
    const maybeMessage = respData["message"];

    if (isObject(maybeError)) {
      const message = (
        typeof maybeError["message"] === "string"
          ? maybeError["message"]
          : "An error occurred"
      ) as string;
      const code = (
        typeof maybeError["code"] === "string"
          ? maybeError["code"]
          : "UNKNOWN_ERROR"
      ) as string;
      const details = maybeError["details"] ?? null;

      return new ApiError(message, code, details, status);
    }

    if (typeof maybeMessage === "string") {
      return new ApiError(maybeMessage, "UNKNOWN_ERROR", null, status);
    }
  }

  return new ApiError(
    error.message || "An error occurred",
    "NETWORK_ERROR",
    null,
    status,
  );
}

const styles = {
  green: "color: #00b894; font-weight: bold;",
  red: "color: #d63031; font-weight: bold;",
  yellow: "color: #fdcb6e; font-weight: bold;",
  blue: "color: #0984e3; font-weight: bold;",
  purple: "color: #6c5ce7; font-weight: bold;",
};

class AxiosService {
  private api: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];
  private csrfToken: string | null = null;

  constructor() {
    console.group("%c[AxiosService] Initialization", styles.blue);
    console.log("%cCreating Axios instance…", styles.yellow);
    console.groupEnd();

    this.api = axios.create({
      baseURL: `${config.api.baseUrl}${config.api.prefix}`,
      timeout: config.api.timeOut,
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    this.setupInterceptors();
    void this.initializeCsrfToken();
  }

  private async initializeCsrfToken() {
    console.group("%c[CSRF] Initializing", styles.purple);

    try {
      console.log("%cFetching CSRF token…", styles.yellow);

      const response = await axios.get(
        `${config.api.baseUrl}${config.api.prefix}/csrf-token`,
        {
          withCredentials: true,
        },
      );

      console.log("%cCSRF Response:", styles.blue, response.data);

      const payload = extractNestedData<Record<string, unknown>>(response);
      const token =
        (payload && typeof payload["csrfToken"] === "string"
          ? (payload["csrfToken"] as string)
          : null) ?? null;

      if (token) {
        this.csrfToken = token;
        localStorage.setItem(config.storageKeys.csrfToken, token);
        sessionStorage.setItem(config.storageKeys.csrfToken, token);
        console.log("%cStored CSRF Token:", styles.green, token);
      }
    } catch (err) {
      console.error("%cCSRF fetch failed:", styles.red, err);
    }

    console.groupEnd();
  }

  private subscribeTokenRefresh(cb: (token: string) => void) {
    console.log("%c[Refresh Queue] Added subscriber", styles.yellow);
    this.refreshSubscribers.push(cb);
  }

  private onRefreshed(token: string) {
    console.group(
      "%c[Refresh Queue] Publishing token to subscribers",
      styles.purple,
    );

    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];

    console.groupEnd();
  }

  private setupInterceptors() {
    console.group("%c[AxiosService] Setting up interceptors", styles.blue);
    console.groupEnd();

    // ---------------------------- REQUEST ----------------------------
    this.api.interceptors.request.use(
      (reqConfig: InternalAxiosRequestConfig) => {
        console.groupCollapsed("%c[Request] → " + reqConfig.url, styles.green);

        const token = localStorage.getItem(config.storageKeys.accessToken);
        const headers = (reqConfig.headers ?? {}) as Record<string, string>;

        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
          console.log("%cAttached Access Token:", styles.blue, token);
        }

        const method = (reqConfig.method ?? "GET").toUpperCase();
        if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
          const csrfToken =
            this.csrfToken ??
            localStorage.getItem(config.storageKeys.csrfToken) ??
            sessionStorage.getItem(config.storageKeys.csrfToken);
          if (csrfToken) {
            headers["X-CSRF-Token"] = csrfToken;
            headers["X-CSRF-TOKEN"] = csrfToken;
            console.log("%cAttached CSRF Token:", styles.blue, csrfToken);
          }
        }

        reqConfig.headers = headers as AxiosRequestHeaders;

        console.groupEnd();
        return reqConfig;
      },

      (error) => {
        console.error("%c[Request Error]", styles.red, error);
        return Promise.reject(error);
      },
    );

    // ---------------------------- RESPONSE ----------------------------
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        console.groupCollapsed(
          "%c[Response] ✓ " + response.config.url,
          styles.green,
        );
        console.log("%cStatus:", styles.green, response.status);
        console.log("%cData:", styles.blue, response.data);
        console.groupEnd();

        return response;
      },

      async (error: AxiosError<unknown>) => {
        console.group("%c[Response Error]", styles.red);
        console.log(error);
        console.groupEnd();

        const originalRequest =
          (error.config as InternalAxiosRequestConfig & {
            _retry?: boolean;
            _csrfRetry?: boolean;
          }) || undefined;

        if (!error.response) {
          console.error("%cNetwork Error: No response", styles.red);
          return Promise.reject(
            new ApiError("Network error", "NETWORK_ERROR", null, 0),
          );
        }

        const status = error.response.status;
        console.log("%cStatus:", styles.yellow, status);

        if (status === 403 && !originalRequest._csrfRetry) {
          const errorData = error.response.data as unknown;

          // Check if it's a CSRF error
          if (
            (isObject(errorData) &&
              errorData["error"] &&
              isObject(errorData["error"]) &&
              errorData["error"]["code"] === "EBADCSRFTOKEN") ||
            (isObject(errorData) && errorData["code"] === "EBADCSRFTOKEN") ||
            (isObject(errorData) &&
              errorData["message"] &&
              typeof errorData["message"] === "string" &&
              errorData["message"].toLowerCase().includes("csrf"))
          ) {
            originalRequest._csrfRetry = true;

            // Refetch CSRF token
            await this.initializeCsrfToken();

            // Retry with new token
            const csrfToken =
              this.csrfToken ??
              localStorage.getItem(config.storageKeys.csrfToken);

            if (csrfToken && originalRequest.headers) {
              originalRequest.headers["X-CSRF-Token"] = csrfToken;
              originalRequest.headers["X-CSRF-TOKEN"] = csrfToken;
            }

            return this.api(originalRequest);
          }
        }

        // ---------------------------- HANDLE 401 (REFRESH) ----------------------------
        if (status === 401 && originalRequest && !originalRequest._retry) {
          // --- NEW: guard to skip refresh flow for auth endpoints (login, register, refresh, etc.)
          const requestUrl = (originalRequest && originalRequest.url) || "";

          const isAuthEndpoint =
            (config.api.authEndPts.login &&
              requestUrl.includes(config.api.authEndPts.login)) ||
            (config.api.authEndPts.register &&
              requestUrl.includes(config.api.authEndPts.register)) ||
            (config.api.authEndPts.forgotPasswordOtp &&
              requestUrl.includes(config.api.authEndPts.forgotPasswordOtp)) ||
            (config.api.authEndPts.verifyOtp &&
              requestUrl.includes(config.api.authEndPts.verifyOtp)) ||
            (config.api.authEndPts.resetPassword &&
              requestUrl.includes(config.api.authEndPts.resetPassword)) ||
            (config.api.authEndPts.refresh &&
              requestUrl.includes(config.api.authEndPts.refresh)) ||
            (config.api.authEndPts.logout &&
              requestUrl.includes(config.api.authEndPts.logout)) ||
            (config.api.authEndPts.resendOtp &&
              requestUrl.includes(config.api.authEndPts.resendOtp)) ||
            (config.api.authEndPts.resendVerifyEmail &&
              requestUrl.includes(config.api.authEndPts.resendVerifyEmail));

          if (isAuthEndpoint) {
            console.warn(
              "%c[401] Received from auth endpoint — skipping token refresh",
              styles.yellow,
            );

            const apiError = extractApiError(error);
            console.error(
              "%c[API Error]",
              styles.red,
              `${apiError.code}: ${apiError.message}`,
              apiError.details,
            );

            return Promise.reject(apiError);
          }

          console.group("%c[401] Refresh Flow Started", styles.purple);

          if (this.isRefreshing) {
            console.log(
              "%cAlready refreshing → queueing request",
              styles.yellow,
            );

            console.groupEnd(); // end [401]
            return new Promise<AxiosResponse>((resolve, reject) => {
              this.subscribeTokenRefresh((token) => {
                try {
                  const headers = (originalRequest.headers ?? {}) as Record<
                    string,
                    string
                  >;
                  headers["Authorization"] = `Bearer ${token}`;
                  originalRequest.headers = headers as AxiosRequestHeaders;

                  console.log(
                    "%cRetrying request after refresh…",
                    styles.green,
                  );
                  resolve(this.api.request(originalRequest));
                } catch (err) {
                  reject(err);
                }
              });
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const sessionId = localStorage.getItem(
              config.storageKeys.sessionId,
            );

            console.log(
              "%cRefreshing token using sessionId:",
              styles.yellow,
              sessionId,
            );

            const refreshResp = await this.api.post(
              config.api.authEndPts.refresh,
              { sessionId },
            );

            console.log("%cRefresh Response:", styles.blue, refreshResp.data);

            const data = extractNestedData<RefreshPayload>(refreshResp);
            const accessToken = data?.accessToken ?? data?.token ?? null;
            const newSessionId = data?.sessionId ?? null;

            console.log("%cExtracted Refresh Payload:", styles.yellow, {
              accessToken,
              newSessionId,
            });

            if (!accessToken) throw new Error("No access token received");

            localStorage.setItem(config.storageKeys.accessToken, accessToken);
            if (newSessionId)
              localStorage.setItem(config.storageKeys.sessionId, newSessionId);

            console.log("%cStored new tokens.", styles.green);

            this.onRefreshed(accessToken);

            const headers = (originalRequest.headers ?? {}) as Record<
              string,
              string
            >;
            headers["Authorization"] = `Bearer ${accessToken}`;
            originalRequest.headers = headers as AxiosRequestHeaders;

            console.log("%cRetrying original request…", styles.green);

            console.groupEnd();
            return this.api.request(originalRequest);
          } catch (err) {
            console.error("%c[Refresh Error]", styles.red, err);

            localStorage.removeItem(config.storageKeys.accessToken);
            localStorage.removeItem(config.storageKeys.sessionId);

            // --- NEW: soft SPA-friendly logout: dispatch event so React router can handle navigation
            try {
              window.dispatchEvent(new CustomEvent("auth:loggedOut"));
            } catch (e) {
              // fallback to a hard redirect only if dispatch fails
              console.warn(
                "%cUnable to dispatch auth:loggedOut event",
                styles.yellow,
                e,
              );
              window.location.href = "/login";
            }

            return Promise.reject(err);
          } finally {
            this.isRefreshing = false;
          }
        }

        // ---------------------------- GENERAL ERROR ----------------------------
        const apiError = extractApiError(error);
        console.error(
          "%c[API Error]",
          styles.red,
          `${apiError.code}: ${apiError.message}`,
          apiError.details,
        );

        return Promise.reject(apiError);
      },
    );
  }

  public getInstance(): AxiosInstance {
    return this.api;
  }

  public async refreshCsrfToken(): Promise<void> {
    await this.initializeCsrfToken();
  }
}

export const axiosService = new AxiosService();
export const axiosInstance = axiosService.getInstance();
