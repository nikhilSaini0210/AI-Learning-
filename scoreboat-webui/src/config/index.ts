export const config = {
  api: {
    timeOut: Number(import.meta.env.VITE_API_TIMEOUT),
    prefix: import.meta.env.VITE_API_PREFIX,

        baseUrl: "http://localhost:4000", 
    // import.meta.env.VITE_API_LIVE_URL,

    authEndPts: {
      login: "/auth/login",
      register: "/auth/register",
      logout: "/auth/logout",
      refresh: "/auth/refresh",
      resendVerifyEmail: "/auth/resend-verification",
      forgotPasswordOtp: "/auth/forgot-password-otp",
      verifyOtp: "/auth/verify-otp",
      resendOtp: "/auth/resend-otp",
      resetPassword: "/auth/reset-password",
    },

    userEndPts: {
      me: "/user/me",
      changePassword: "/user/change-password",
      addCourseExam: "/user/add-course-exam",
    },
  },

  storageKeys: {
    accessToken: import.meta.env.VITE_STORAGE_ACCESS_TOKEN_KEY,
    sessionId: import.meta.env.VITE_STORAGE_SESSION_ID_KEY,
    csrfToken: import.meta.env.VITE_STORAGE_CSRF_TOKEN_KEY,
    rememberedCredentials: import.meta.env.VITE_STORAGE_REMEMBERED_KEY,
    theme: import.meta.env.VITE_STORAGE_THEME_KEY,
  },

  expiresTime: {
    rememberExpiry: Number(
      import.meta.env.VITE_REMEMBER_EXPIRY_MS || 2592000000,
    ),
    maxAttempt: Number(import.meta.env.VITE_MAX_RESEND_ATTEMPTS || 5),
    otpResendTime: Number(import.meta.env.VITE_OTP_RESEND_TIME_SEC || 60),
  },

  apiKeyCongig: {
    batchSize: Number(import.meta.env.VITE_MAX_BATCH_SIZE || 5),
  },

  googleCre: {
    clientUrl: import.meta.env.VITE_GOOGLE_URI,
    GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID,
  },
};
