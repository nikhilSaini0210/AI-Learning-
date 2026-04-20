import { useAuthStore } from '../store';
import api, { handleLogout } from './axiosInstance';
import {
  ApiResponse,
  AuthUser,
  GooglePayload,
  LoginPayload,
  MobileOtpPayload,
  MobileRegPayload,
  OtpPayload,
  PromoMagicPayload,
  RegisterPayload,
  ResetPwPayload,
} from './interface';
import { userApi } from './userApi';

type LoginResponse = {
  accessToken: string;
  sessionId?: string;
  refreshToken?: string;
  user?: AuthUser;
};

const auth = () => useAuthStore.getState();

const handleLoginResponse = async (data: LoginResponse): Promise<void> => {
  auth().setSession(data);

  if (!data.user) {
    try {
      await userApi.getProfile();
    } catch (e) {
      console.warn('[Auth] getProfile after login failed:', e);
    }
  }
};

export const authApi = {
  //EMAIL PASSWORD REGISTER
  register: async (d: RegisterPayload) => {
    const r = await api.post<
      ApiResponse<{
        accessToken: string;
        refreshToken?: string;
        sessionId?: string;
      }>
    >('/auth/register', d);
    if (r.data.data) {
      await handleLoginResponse(r.data.data);
    }
    return r;
  },

  // MOBILE REGISTER
  registerWithMobile: async (d: MobileRegPayload) => {
    const r = await api.post<ApiResponse>('/auth/mobile/register', d);
    return r;
  },
  verifyMobileOtp: async (d: MobileOtpPayload) => {
    const r = await api.post<
      ApiResponse<{
        accessToken: string;
        refreshToken?: string;
        sessionId?: string;
      }>
    >('/auth/mobile/verify-otp', d);
    if (r.data.data) {
      await handleLoginResponse(r.data.data);
    }
    return r;
  },
  resendMobileOtp: async (
    d: Pick<MobileOtpPayload, 'mobile' | 'mobileCountryCode'>,
  ) => {
    const r = await api.post<ApiResponse>('/auth/mobile/resend-otp', d);
    return r;
  },
  requestMobileOtp: async (
    d: Pick<MobileOtpPayload, 'mobile' | 'mobileCountryCode'>,
  ) => {
    const r = api.post<ApiResponse>('/auth/mobile/request-otp', d);
    return r;
  },

  // verifyEmail: (d: { token: string }) =>
  //   api.post<ApiResponse>('/auth/verify-email', d),

  // resendVerification: () => api.post<ApiResponse>('/auth/resend-verification'),

  // FORGOT PASSWORD
  forgotPasswordOtp: async (d: Pick<OtpPayload, 'email'>) => {
    const r = await api.post<ApiResponse>('/auth/forgot-password-otp', d);
    return r;
  },
  verifyOtp: async (d: OtpPayload) => {
    const r = await api.post<ApiResponse>('/auth/verify-otp', d);
    return r;
  },
  resendOtp: async (d: Pick<OtpPayload, 'email'>) => {
    const r = await api.post<ApiResponse>('/auth/resend-otp', d);
    return r;
  },
  resetPassword: async (d: ResetPwPayload) => {
    const r = await api.post<ApiResponse>('/auth/reset-password', d);
    return r;
  },

  requestPromoMagicLink: (d: Pick<OtpPayload, 'email'>) =>
    api.post<ApiResponse>('/auth/promo/request-magic-link', d),
  promoMagicLogin: (d: PromoMagicPayload) =>
    api.post<ApiResponse>('/auth/promo/magic-login', d),

  // PASSWORD EMAIL LOGIN
  login: async (d: LoginPayload) => {
    const r = await api.post<
      ApiResponse<{
        accessToken: string;
        refreshToken?: string;
        sessionId?: string;
      }>
    >('/auth/login', d);
    if (r.data.data) {
      await handleLoginResponse(r.data.data);
    }
    return r;
  },

  // GOOGLE LOGIN
  googleLogin: async (d: GooglePayload) => {
    const r = await api.post<
      ApiResponse<{
        accessToken: string;
        refreshToken?: string;
        sessionId?: string;
      }>
    >('/auth/google', d);
    if (r.data.data) {
      await handleLoginResponse(r.data.data);
    }
    return r;
  },

  // EMAIL OTP LOGIN
  loginWithOtp: async (d: Pick<OtpPayload, 'email'>) => {
    const r = await api.post<ApiResponse>('/auth/login-with-otp', d);
    return r;
  },
  loginVerifyOtp: async (d: OtpPayload) => {
    const r = await api.post<
      ApiResponse<{
        accessToken: string;
        refreshToken?: string;
        sessionId?: string;
      }>
    >('/auth/login-verify-otp', d);
    if (r.data.data) {
      await handleLoginResponse(r.data.data);
    }
    return r;
  },
  loginResendOtp: async (d: Pick<OtpPayload, 'email'>) => {
    const r = await api.post<ApiResponse>('/auth/login-resend-otp', d);
    return r;
  },

  refresh: async () => {
    const r = await api.post<
      ApiResponse<{
        accessToken: string;
        refreshToken?: string;
        sessionId?: string;
      }>
    >('/auth/refresh', {
      refreshToken: auth().refreshToken,
      sessionId: auth().sessionId,
    });
    if (r.data.data) {
      auth().setAccessToken(r.data.data?.accessToken);
      auth().setSession(r.data.data);
    }
    return r;
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } finally {
      handleLogout();
    }
  },
};
