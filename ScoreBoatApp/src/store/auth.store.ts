import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { AuthState } from './interface';
import { mmkvZustandAdapter } from '../core/mmkv';
import { cancelRefresh, scheduleRefresh, verifyToken } from '../core/token';
import { authApi } from '../api';
import { Config } from '../constants';

const doRefresh = async () => {
  await authApi.refresh();
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      sessionId: null,
      tokenExpiry: null,
      user: null,
      subscription: null,
      isAuthenticated: false,
      isHydrated: false,

      setSession: ({ accessToken, refreshToken, sessionId }) => {
        const { valid, payload, error } = verifyToken(accessToken);
        if (!valid || !payload) {
          console.warn('[AuthStore] setSession rejected:', error);
          return false;
        }
        set({
          accessToken,
          refreshToken: refreshToken ?? get().refreshToken,
          sessionId: sessionId ?? get().sessionId,
          tokenExpiry: payload.exp * 1000,
          isAuthenticated: true,
        });
        scheduleRefresh(accessToken, doRefresh);
        return true;
      },

      setAccessToken: accessToken => {
        const { valid, payload, error } = verifyToken(accessToken);
        if (!valid || !payload) {
          console.warn('[AuthStore] setAccessToken rejected:', error);
          return false;
        }
        set({
          accessToken,
          tokenExpiry: payload.exp * 1000,
          isAuthenticated: true,
        });
        scheduleRefresh(accessToken, doRefresh);
        return true;
      },

      setUser: user => {
        set({ user: user ?? get().user });
      },

      setSubscription: sub => {
        set({ subscription: sub ?? get().subscription });
      },

      updateUser: patch => {
        const current = get().user;
        if (current) set({ user: { ...current, ...patch } });
      },

      clearSession: () => {
        cancelRefresh();
        set({
          accessToken: null,
          refreshToken: null,
          sessionId: null,
          tokenExpiry: null,
          user: null,
          isAuthenticated: false,
          subscription: null,
        });
      },

      _onHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: Config.storage.AUTH_STORE,
      storage: createJSONStorage(() => mmkvZustandAdapter),

      partialize: ({
        accessToken,
        refreshToken,
        sessionId,
        tokenExpiry,
        user,
      }) => ({
        accessToken,
        refreshToken,
        sessionId,
        tokenExpiry,
        user,
      }),

      onRehydrateStorage: () => state => {
        if (!state) return;
        const { valid } = verifyToken(state.accessToken);
        if (valid) {
          state.isAuthenticated = true;
          scheduleRefresh(state.accessToken, doRefresh);
        } else {
          state.accessToken =
            state.refreshToken =
            state.sessionId =
            state.tokenExpiry =
            state.user =
              null;
          state.isAuthenticated = false;
        }
        state._onHydrated();
      },
    },
  ),
);

export const selectUser = (s: AuthState) => s.user;
export const selectSubscription = (s: AuthState) => s.subscription;
export const selectAccessToken = (s: AuthState) => s.accessToken;
export const selectRefreshToken = (s: AuthState) => s.refreshToken;
export const selectIsAuthenticated = (s: AuthState) => s.isAuthenticated;
export const selectIsHydrated = (s: AuthState) => s.isHydrated;
export const selectTokenExpiry = (s: AuthState) => s.tokenExpiry;
