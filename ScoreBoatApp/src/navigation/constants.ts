import { TabKey } from './BottomTabbar';

export const SCREEN_OPTIONS = {
  headerShown: false,
  animation: 'slide_from_right',
} as const;

export const DEFAULT_TAB: TabKey = 'Dashboard';
export const ONBOARDING_OPTIONS = { animation: 'fade' } as const;
