import RNConfig from 'react-native-config';

export const Config = {
  api: {
    baseUrl: RNConfig.API_BASE_URL,
    prefix: RNConfig.API_PREFIX,
    timeout: Number(RNConfig.API_TIMEOUT),
    authEndpoints: {
      login: '/auth/login',
      register: '/auth/register',
      logout: '/auth/logout',
      refresh: '/auth/refresh',
      forgotPassword: '/auth/forgot-password-otp',
      verifyOtp: '/auth/verify-otp',
      resetPassword: '/auth/reset-password',
      resendOtp: '/auth/resend-otp',
      csrfToken: '/csrf-token',
      resendVerifyEmail: '/auth/resend-verification',
    },
    userEndpoints: {
      me: '/user/me',
      changePassword: '/user/change-password',
    },
  },
  storage: {
    ENCRYPTION_KEY: String(RNConfig.ENCRYPTION_KEY),
    ENCRYPTION_ID: String(RNConfig.ENCRYPTION_ID),
    AUTH_STORE: String(RNConfig.AUTH_STORE),
    SETTINGS_STORE: String(RNConfig.SETTINGS_STORE),
  },
  validation: {
    passwordMinLength: 8,
    otpLength: 6,
  },
  timer: {
    otpResendSeconds: 60,
    maxResendAttempts: 5,
  },

  google: {
    googleWebClientId: String(RNConfig.GOOGLE_WEB_CLIENT_ID),
  },
};
