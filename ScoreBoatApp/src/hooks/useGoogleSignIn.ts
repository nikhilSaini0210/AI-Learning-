import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { UseGoogleSignInResult } from './paymentInterface';
import { useCallback, useRef, useState } from 'react';
import { useAuthStore } from '../store';
import { authApi } from '../api';
import { Config } from '../constants';

let configured = false;
const ensureConfigured = () => {
  if (configured) return;
  GoogleSignin.configure({
    webClientId: Config.google.googleWebClientId as string,
    offlineAccess: true,
    scopes: ['openid', 'email', 'profile'],
  });
  configured = true;
};

export const useGoogleSignIn = (): UseGoogleSignInResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setSession = useAuthStore(s => s.setSession);
  const setAccessToken = useAuthStore(s => s.setAccessToken);

  const inProgress = useRef(false);

  const signIn = useCallback(async () => {
    if (inProgress.current) {
      return { success: false, error: null };
    }

    inProgress.current = true;

    ensureConfigured();
    setIsLoading(true);
    setError(null);

    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      const result = await GoogleSignin.signIn();

      if (result.type !== 'success' || !result.data) {
        throw new Error('Google sign-in failed or cancelled');
      }

      const { serverAuthCode } = result.data;

      if (!serverAuthCode) {
        throw new Error(
          'Google sign-in did not return an auth code. Check webClientId and offlineAccess config.',
        );
      }

      const res = await authApi.googleLogin({
        code: serverAuthCode,
        source: 'mobile',
      });

      if (!res.data?.data) {
        throw new Error('Invalid response from server');
      }

      const { accessToken, refreshToken } = res.data.data as any;
      if (accessToken && refreshToken) {
        setSession({ accessToken, refreshToken });
        setAccessToken(accessToken);
      }

      return { success: true, error: null };
    } catch (err: any) {
      let errorMessage: string | null = null;

      if (
        err?.code === statusCodes.SIGN_IN_CANCELLED ||
        err?.code === statusCodes.IN_PROGRESS
      ) {
        errorMessage = null;
      } else if (err?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        errorMessage = 'Google Play Services is not available on this device.';
      } else if (err?.isNetworkError) {
        errorMessage =
          'No internet connection. Please check your network and try again.';
      } else {
        const backendMessage = err?.userMessage ?? err?.response?.data?.message;
        errorMessage =
          backendMessage ??
          err?.message ??
          'Google sign-in failed. Please try again.';
      }

      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
      inProgress.current = false;
    }
  }, [setAccessToken, setSession]);

  const clearError = useCallback(() => setError(null), []);

  const signOut = useCallback(async () => {
    try {
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
    } catch {
      // signOut rarely fails — safe to ignore
    }
  }, []);

  const revokeAccess = useCallback(async () => {
    try {
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
    } catch {
      // Ignore — token may already be revoked
    }
  }, []);

  return { signIn, isLoading, error, clearError, signOut, revokeAccess };
};
