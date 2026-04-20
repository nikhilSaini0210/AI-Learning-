import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULTS, SettingsState } from './interface';
import { mmkvZustandAdapter } from '../core/mmkv';
import { Config } from '../constants';

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      ...DEFAULTS,
      isHydrated: false,

      setTheme: theme => set({ theme }),
      setLanguage: language => set({ language }),
      setNotifications: notificationsEnabled => set({ notificationsEnabled }),
      setOnboardingDone: onboardingDone => set({ onboardingDone }),
      setLastActiveRoute: lastActiveRoute => set({ lastActiveRoute }),
      resetSettings: () => set({ ...DEFAULTS }),
      _onHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: Config.storage.SETTINGS_STORE,
      storage: createJSONStorage(() => mmkvZustandAdapter),
      onRehydrateStorage: () => state => state?._onHydrated(),
    },
  ),
);

export const selectTheme = (s: SettingsState) => s.theme;
export const selectLanguage = (s: SettingsState) => s.language;
export const selectNotifications = (s: SettingsState) => s.notificationsEnabled;
export const selectOnboardingDone = (s: SettingsState) => s.onboardingDone;
export const selectLastActiveRoute = (s: SettingsState) => s.lastActiveRoute;
