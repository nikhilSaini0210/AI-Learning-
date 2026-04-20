import { useColorScheme } from 'react-native';
import { AppColors, DarkColors, LightColors } from '../constants';
import { AppTheme, selectTheme, useSettingsStore } from '../store';

export interface UseThemeResult {
  Colors: AppColors;
  isDark: boolean;
  theme: AppTheme;
  setTheme: (t: AppTheme) => void;
}

export const useTheme = (): UseThemeResult => {
  const storedTheme = useSettingsStore(selectTheme);
  const setTheme = useSettingsStore(s => s.setTheme);
  const systemScheme = useColorScheme();

  const isDark =
    storedTheme === 'dark'
      ? true
      : storedTheme === 'light'
      ? false
      : systemScheme !== 'light';

  const Colors: AppColors = isDark ? DarkColors : LightColors;

  return { Colors, isDark, theme: storedTheme, setTheme };
};
