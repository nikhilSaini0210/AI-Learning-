import React, { FC, useMemo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { linking, RootStackParamList, routes } from './Routes';
import { NavigationContainer } from '@react-navigation/native';
import AuthNavigator from './AuthNavigator';
import { navigationRef } from '../utils';
import {
  selectIsAuthenticated,
  selectOnboardingDone,
  selectUser,
  useAuthStore,
  useSettingsStore,
} from '../store';
import MainNavigatorWrapper from './MainNavigatorWrapper';
import { useTheme } from '../hooks';
import { StatusBar } from 'react-native';
import { OnboardingScreen } from '../screens/on-boarding';
import { ONBOARDING_OPTIONS, SCREEN_OPTIONS } from './constants';

const Stack = createNativeStackNavigator<RootStackParamList>();

interface Props {
  onNavigationReady?: () => void;
}

const AppNavigator: FC<Props> = ({ onNavigationReady }) => {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const user = useAuthStore(selectUser);
  const onboardingDone = useSettingsStore(selectOnboardingDone);
  const settingsHydrated = useSettingsStore(s => s.isHydrated);
  const { isDark } = useTheme();

  const isLoggedIn = Boolean(isAuthenticated && user);

  const showOnboarding = settingsHydrated && !onboardingDone;

  const initialRouteName = useMemo<keyof RootStackParamList>(() => {
    if (showOnboarding) return routes.OnBoarding;
    if (isLoggedIn) return routes.Main;
    return routes.Auth;
  }, [showOnboarding, isLoggedIn]);

  const barStyle = isDark ? 'light-content' : 'dark-content';

  return (
    <NavigationContainer
      ref={navigationRef}
      linking={linking}
      onReady={onNavigationReady}
    >
      <StatusBar
        barStyle={barStyle}
        backgroundColor="transparent"
        translucent
      />
      <Stack.Navigator
        screenOptions={SCREEN_OPTIONS}
        initialRouteName={initialRouteName}
      >
        {showOnboarding ? (
          <Stack.Screen
            name={routes.OnBoarding}
            options={ONBOARDING_OPTIONS}
            component={OnboardingScreen}
          />
        ) : isLoggedIn ? (
          <Stack.Screen name={routes.Main} component={MainNavigatorWrapper} />
        ) : (
          <Stack.Screen name={routes.Auth} component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
