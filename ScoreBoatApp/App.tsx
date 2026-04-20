import React, { useCallback, useRef } from 'react';
import { AppBootstrap } from './src/setup';
import { SplashScreen } from './src/screens/splash';
import { AppNavigator } from './src/navigation';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  FeedbackModalContainer,
  InputModalContainer,
  NetworkContainer,
  ToastContainer,
} from './src/universal';

const App = () => {
  const onNavigationReadyRef = useRef<(() => void) | undefined>(undefined);

  const handleNavigationReady = useCallback(() => {
    onNavigationReadyRef.current?.();
  }, []);

  return (
    <SafeAreaProvider>
      <AppBootstrap
        splash={<SplashScreen />}
        navigationReadyRef={onNavigationReadyRef}
      >
        <AppNavigator onNavigationReady={handleNavigationReady} />
        <ToastContainer />
        <FeedbackModalContainer />
        <InputModalContainer />
        <NetworkContainer />
      </AppBootstrap>
    </SafeAreaProvider>
  );
};

export default App;
