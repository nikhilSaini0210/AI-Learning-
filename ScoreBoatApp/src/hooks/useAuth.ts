import { useCallback } from 'react';
import {
  selectIsAuthenticated,
  selectIsHydrated,
  selectUser,
  useAuthStore,
  useUiStore,
  selectSubscription
} from '../store';
import {
  authApi,
  GooglePayload,
  LoginPayload,
  MobileOtpPayload,
  MobileRegPayload,
  OtpPayload,
  RegisterPayload,
  ResetPwPayload,
} from '../api';

const LOADING_KEY = '@auth';

export const useAuth = () => {
  const user = useAuthStore(selectUser);
  const subscription = useAuthStore(selectSubscription);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const isHydrated = useAuthStore(selectIsHydrated);
  const updateUser = useAuthStore(s => s.updateUser);
  const { startLoading, stopLoading, isLoading } = useUiStore();

  const run = useCallback(
    async <T>(fn: () => Promise<T>, key = LOADING_KEY): Promise<T> => {
      startLoading(key);
      try {
        return await fn();
      } catch (err: unknown) {
        throw err;
      } finally {
        stopLoading(key);
      }
    },
    [startLoading, stopLoading],
  );

  return {
    user,
    subscription,
    isAuthenticated,
    isHydrated,
    isLoading: isLoading(LOADING_KEY),

    // PASSWORD EMAIL LOGIN
    login: (d: LoginPayload) => run(() => authApi.login(d).then(r => r.data)),

    // GOOGLE LOGIN
    googleLogin: (d: GooglePayload) =>
      run(() => authApi.googleLogin(d).then(r => r.data)),

    // EMAIL OTP LOGIN
    loginVerifyOtp: (d: OtpPayload) =>
      run(() => authApi.loginVerifyOtp(d).then(r => r.data)),
    loginResendOtp: (d: Pick<OtpPayload, 'email'>) =>
      run(() => authApi.loginResendOtp(d).then(r => r.data)),

    //EMAIL PASSWORD REGISTER
    register: (d: RegisterPayload) =>
      run(() => authApi.register(d).then(r => r.data)),

    // MOBILE REGISTER
    registerWithMobile: (d: MobileRegPayload) =>
      run(() => authApi.registerWithMobile(d).then(r => r.data)),
    verifyMobileOtp: (d: MobileOtpPayload) =>
      run(() => authApi.verifyMobileOtp(d).then(r => r.data)),
    resendMobileOtp: (
      d: Pick<MobileOtpPayload, 'mobile' | 'mobileCountryCode'>,
    ) => run(() => authApi.resendMobileOtp(d).then(r => r.data)),
    requestMobileOtp: (
      d: Pick<MobileOtpPayload, 'mobile' | 'mobileCountryCode'>,
    ) => run(() => authApi.requestMobileOtp(d).then(r => r.data)),

    logout: () => run(() => authApi.logout(), 'auth.logout'),

    // FORGOT PASSWORD
    forgotPasswordOtp: (d: Pick<OtpPayload, 'email'>) =>
      run(() => authApi.forgotPasswordOtp(d).then(r => r.data)),
    verifyOtp: (d: OtpPayload) =>
      run(() => authApi.verifyOtp(d).then(r => r.data)),
    resendOtp: (d: Pick<OtpPayload, 'email'>) =>
      run(() => authApi.resendOtp(d).then(r => r.data)),
    resetPassword: (d: ResetPwPayload) =>
      run(() => authApi.resetPassword(d).then(r => r.data)),

    // verifyEmail: (d: { token: string }) =>
    //   run(() => authApi.verifyEmail(d).then(r => r.data)),
    // resendVerification: () =>
    //   run(() => authApi.resendVerification().then(r => r.data)),

    updateUser,
  };
};
