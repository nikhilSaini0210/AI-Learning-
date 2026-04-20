import dotenv from "dotenv";

dotenv.config();

const config = {
  env: process.env.NODE_ENV,
  port: parseInt(process.env.PORT || "4000", 10),
  corsOrigin: process.env.CORS_ORIGIN || "*",
  mongoURI: process.env.MONGO_URI,

  jwt: {
    secret: process.env.JWT_ACCESS_SECRET,
    // expiry: process.env.JWT_ACCESS_EXPIRY || "15m",
        expiry: "1440m",
  },
  refresh: {
    bytes: parseInt(process.env.REFRESH_TOKEN_BYTES || "64", 10),
    hashAlgo: process.env.REFRESH_TOKEN_HASH_ALGO || "sha256",
    expiryDays: parseInt(process.env.REFRESH_TOKEN_EXPIRY_DAYS || "7", 10),
  },
  bcryptRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || "12", 10),

  redisUrl: process.env.REDIS_URL || "redis://127.0.0.1:6379",

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || "1000", 10),
  },
  cookies: {
    name: process.env.REFRESH_COOKIE_NAME || "refreshToken",
    path: process.env.REFRESH_COOKIE_PATH || "/api/v1/auth/refresh",
    secure: (process.env.REFRESH_COOKIE_SECURE || "true") === "true",
    // For magic-link logins initiated from email (cross-site navigation), the
    // refresh cookie must allow cross-site setting. Use env override or default
    // to 'none' in production and 'lax' in development.
    sameSite:
      process.env.REFRESH_COOKIE_SAMESITE ||
      (process.env.NODE_ENV === "production" ? "none" : "lax"),
    // Optional domain to set for cookies (e.g. ".scoreboat.com" for cross-subdomain)
    domain: process.env.REFRESH_COOKIE_DOMAIN || undefined,
  },
  csrf: {
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  },
  cors: {
    allowedOrigin: [
      "http://localhost:5173",

      process.env.ALLOWED_ORIGIN_LIVE || "https://scoreboat.onrender.com",
      process.env.ALLOWED_ORIGIN_LIVE_DOMAIN || "https://scoreboat.com",
    ],
  },
  loginLockout: {
    maxAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS || "5", 10),
    expireSeconds: parseInt(process.env.LOGIN_LOCKOUT_SECONDS || "300", 10),
  },

  email: {
    bytes: parseInt(process.env.EMAIL_TOKEN_BYTES || "40", 10),
    expiry: parseInt(process.env.EMAIL_TOKEN_EXPIRY || "120m", 10),
    secure: false,
    brevoApiKey: process.env.BREVO_API_KEY,
    senderEmail: process.env.SENDER_EMAIL,
    senderName: process.env.SENDER_NAME,
  },

  otp: {
    otpLength: parseInt(process.env.OTP_LENGTH || "6", 10),
    otpExpiry: parseInt(process.env.OTP_EXPIRY_SECONDS || "600", 10),
    otpResendLimit: parseInt(process.env.OTP_RESEND_LIMIT || "5", 10),
    otpResendThrottleSeconds: parseInt(
      process.env.OTP_RESEND_THROTTLE_SECONDS || "60",
      10,
    ),
    otpMaxVerifyAttempts: parseInt(
      process.env.OTP_MAX_VERIFY_ATTEMPTS || "5",
      10,
    ),
  },

  frontendBaseUrl: process.env.FRONTEND_BASE_URL,
  backendBaseUrl: process.env.BACKEND_BASE_URL,

  app: {
    loginDeepLink: process.env.APP_LOGIN_DEEPLINK || "myapp://login",
  },

  apiPrefix: process.env.API_PREFIX || "/api/v1",

  ai: {
    provider: process.env.GROQ_PROVIDER,
    apiKey: process.env.GROQ_API_KEY,
    model: process.env.GROQ_AI_MODEL,
  },

  googleCred: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  },

  adminCred: {
    username: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    pass: process.env.ADMIN_PASS,
  },

  razorpayCred: {
    apiKey: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  },

  promo: {
    magicLinkExpiryMinutes: parseInt(
      process.env.PROMO_MAGICLINK_EXPIRY_MINUTES || "1440",
      10,
    ), // default 24h
    defaultDurationDays: parseInt(process.env.PROMO_DEFAULT_DAYS || "14", 10),
    defaultExamQuota: parseInt(process.env.PROMO_DEFAULT_EXAM_QUOTA || "5", 10),
    // Secret used to sign campaign-level tokens. Defaults to JWT secret if not provided.
    secret: process.env.PROMO_SECRET || process.env.JWT_ACCESS_SECRET,
  },

  chatwayCred: {
    USERNAME: process.env.CHATWAY_USERNAME,
    CHATWAY_TOKEN: process.env.CHATWAY_TOKEN,
  },

  sms_cred: {
    SMS_USERNAME: process.env.SMS_USERNAME,
    SMS_API_KEY: process.env.SMS_API_KEY,
    SMS_API_REQUEST: process.env.SMS_API_REQUEST,
    SMS_SENDER: process.env.SMS_SENDER,
    SMS_ROUTE: process.env.SMS_ROUTE,
    SMS_TEMPLATE_ID: process.env.SMS_TEMPLATE_ID,
    SMS_FORMAT: process.env.SMS_FORMAT,
  },
};

export default config;
