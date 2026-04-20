import { Appearance } from 'react-native';
import { authApi, fetchCsrfToken, userApi } from '../api';
import { cancelRefresh, scheduleRefresh, verifyToken } from '../core/token';
import { useAuthStore, useSettingsStore, useUiStore } from '../store';

interface Step {
  name: string;
  critical: boolean;
  run: () => Promise<void>;
}

const MIN_SPLASH_MS = 4500;

const steps: Step[] = [
  {
    name: 'auth-token-validation',
    critical: false,
    run: async () => {
      console.info('[Init] Token valid start.');
      const { accessToken, clearSession, setAccessToken, isHydrated } =
        useAuthStore.getState();
      if (!isHydrated || !accessToken) return;

      const { valid } = verifyToken(accessToken);
      if (valid) {
        scheduleRefresh(accessToken, async () => {
          await authApi.refresh();
        });
        console.info('[Init] Token valid, refresh scheduled.');
        return;
      }

      try {
        const res = await authApi.refresh();
        if (res.data.data?.accessToken) {
          setAccessToken(res.data.data.accessToken);
          console.info('[Init] Silent refresh on boot succeeded.');
        }
      } catch {
        cancelRefresh();
        clearSession();
        console.warn('[Init] Stale token cleared on boot.');
      }
    },
  },

  {
    name: 'csrf-prefetch',
    critical: false,
    run: async () => {
      const { isAuthenticated, isHydrated } = useAuthStore.getState();
      if (!isHydrated || !isAuthenticated) return;
      await fetchCsrfToken();
      console.info('[Init] CSRF token pre-fetched.');
    },
  },

  {
    name: 'fetch-user-profile',
    critical: false,
    run: async () => {
      const { isAuthenticated, user, isHydrated } = useAuthStore.getState();
      if (!isHydrated || !isAuthenticated || !user) return;

      try {
        await userApi.getProfile();
        console.info('[Init] User profile loaded.');
      } catch {
        await authApi.logout();
        console.info('[Init] User logout.');
      }
    },
  },

  {
    name: 'apply-settings',
    critical: false,
    run: async () => {
      const { theme, language, isHydrated } = useSettingsStore.getState();

      if (!isHydrated) return;

      if (theme !== 'system') {
        Appearance.setColorScheme(theme);
      }
      // i18n.changeLanguage(language);
      console.info(`[Init] Settings applied — theme:${theme} lang:${language}`);
    },
  },

  {
    name: 'splash-dismiss',
    critical: false,
    run: async () => {
      // const SplashScreen = await import("expo-splash-screen");
      // await SplashScreen.hideAsync();
      // console.info('[Init] Splash intentionally NOT dismissed (testing mode).');

      // 🔴 block forever
      // await new Promise(() => {});
      console.info('[Init] Splash dismissed.');
    },
  },
];

export const initializeApp = async (): Promise<void> => {
  console.info('[Init] Starting...');

  const ui = useUiStore.getState();
  ui.setAppLoading(true);

  const minDelay = new Promise<void>(resolve =>
    setTimeout(resolve, MIN_SPLASH_MS),
  );

  const runSteps = async () => {
    const [tokenStep, ...remainingSteps] = steps;

    try {
      await tokenStep.run();
    } catch (err) {
      if (tokenStep.critical) throw err;
      console.warn(`[Init] Non-critical "${tokenStep.name}" failed:`, err);
    }

    await Promise.all(
      remainingSteps.map(async step => {
        try {
          await step.run();
        } catch (err) {
          if (step.critical) {
            console.error(`[Init] CRITICAL "${step.name}" failed:`, err);
            throw err;
          }
          console.warn(`[Init] Non-critical "${step.name}" failed:`, err);
        }
      }),
    );
  };

  try {
    await Promise.all([runSteps(), minDelay]);
  } finally {
    ui.setAppLoading(false);
  }

  console.info('[Init] Done.');
};
