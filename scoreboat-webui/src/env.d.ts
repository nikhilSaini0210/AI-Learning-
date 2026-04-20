interface ImportMetaEnv {
  readonly MODE: "development" | "production";

  // Base API Hosts
  readonly VITE_API_LOCAL_URL: string;
  readonly VITE_API_LIVE_URL: string;

  // Prefix + Timeout
  readonly VITE_API_PREFIX: string;
  readonly VITE_API_TIMEOUT: string;

  // Auth endpoints
  readonly VITE_AUTH_LOGIN: string;
  readonly VITE_AUTH_REGISTER: string;
  readonly VITE_AUTH_LOGOUT: string;
  readonly VITE_AUTH_REFRESH: string;
  readonly VITE_AUTH_RESEND_VERIFY: string;
  readonly VITE_AUTH_FORGOT_OTP: string;
  readonly VITE_AUTH_VERIFY_OTP: string;
  readonly VITE_AUTH_RESEND_OTP: string;
  readonly VITE_AUTH_RESET_PASSWORD: string;

  // User endpoints
  readonly VITE_USER_ME: string;
  readonly VITE_USER_CHANGE_PASSWORD: string;

  // Storage Keys
  readonly VITE_STORAGE_ACCESS_TOKEN_KEY: string;
  readonly VITE_STORAGE_SESSION_ID_KEY: string;
  readonly VITE_STORAGE_CSRF_TOKEN_KEY: string;
  readonly VITE_STORAGE_REMEMBERED_KEY: string;
  readonly VITE_STORAGE_THEME_KEY: string;

  // Limits / Expiry
  readonly VITE_REMEMBER_EXPIRY_MS: string;
  readonly VITE_MAX_RESEND_ATTEMPTS: string;
  readonly VITE_OTP_RESEND_TIME_SEC: string;
  readonly VITE_MAX_BATCH_SIZE: string;

  // GOOGLE CRED
  readonly VITE_GOOGLE_URI: string;
  readonly VITE_GOOGLE_CLIENT_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
