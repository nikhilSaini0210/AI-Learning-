import { useSettingsStore } from '../store';

export const useAppSettings = () => ({
  theme: useSettingsStore(s => s.theme),
  language: useSettingsStore(s => s.language),
  notificationsEnabled: useSettingsStore(s => s.notificationsEnabled),
  onboardingDone: useSettingsStore(s => s.onboardingDone),
  lastActiveRoute: useSettingsStore(s => s.lastActiveRoute),
  setTheme: useSettingsStore(s => s.setTheme),
  setLanguage: useSettingsStore(s => s.setLanguage),
  setNotifications: useSettingsStore(s => s.setNotifications),
  setOnboardingDone: useSettingsStore(s => s.setOnboardingDone),
  setLastActiveRoute: useSettingsStore(s => s.setLastActiveRoute),
  resetSettings: useSettingsStore(s => s.resetSettings),
});
