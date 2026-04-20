import { Animated, StyleSheet, Text, View } from 'react-native';
import React, {
  FC,
  ReactNode,
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { initializeApp } from './initialize';
import AppErrorBoundary from './AppErrorBoundary';
import { useAuthStore, useSettingsStore } from '../store';
import { AppColors, Fonts } from '../constants';
import { rs } from '../utils';
import { useTheme } from '../hooks';

type BootPhase = 'splash' | 'booting' | 'ready' | 'error';

interface Props {
  children: ReactNode;
  splash?: ReactNode;
  navigationReadyRef: RefObject<(() => void) | undefined>;
}

const SPLASH_FADE_DURATION = 250;

const AppBootstrap: FC<Props> = ({ children, splash, navigationReadyRef }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const [phase, setPhase] = useState<BootPhase>('splash');
  const [bootErr, setBootErr] = useState<Error | null>(null);
  const [splashVisible, setSplashVisible] = useState(true);

  const splashOpacity = useRef(new Animated.Value(1)).current;
  const hasBooted = useRef(false);
  const bootDone = useRef(false);
  const navReady = useRef(false);

  const authReady = useAuthStore(s => s.isHydrated);
  const settingsReady = useSettingsStore(s => s.isHydrated);
  const allReady = authReady && settingsReady;

  const dismissSplash = useCallback(() => {
    Animated.timing(splashOpacity, {
      toValue: 0,
      duration: SPLASH_FADE_DURATION,
      useNativeDriver: true,
    }).start(() => setSplashVisible(false));
  }, [splashOpacity]);

  const tryDismiss = useCallback(() => {
    if (bootDone.current && navReady.current) {
      dismissSplash();
    }
  }, [dismissSplash]);

  useEffect(() => {
    navigationReadyRef.current = () => {
      navReady.current = true;
      tryDismiss();
    };
  }, [navigationReadyRef, tryDismiss]);

  const initApp = useCallback(async () => {
    try {
      await initializeApp();
      setPhase('ready');
      bootDone.current = true;
      tryDismiss();
    } catch (e) {
      setBootErr(e instanceof Error ? e : new Error(String(e)));
      setPhase('error');
    }
  }, [tryDismiss]);

  useEffect(() => {
    if (!allReady || hasBooted.current) return;
    hasBooted.current = true;
    initApp();
  }, [allReady, initApp]);

  if (phase === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.errTitle}>Failed to start app</Text>
        <Text style={styles.errMsg}>{bootErr?.message}</Text>
      </View>
    );
  }

  return (
    <>
      {phase === 'ready' && (
        <AppErrorBoundary Colors={Colors}>{children}</AppErrorBoundary>
      )}
      {splashVisible && (
        <Animated.View
          style={[styles.splashOverlay, { opacity: splashOpacity }]}
          pointerEvents={splashVisible ? 'auto' : 'none'}
        >
          {splash ?? <View style={styles.center} />}
        </Animated.View>
      )}
    </>
  );
};

export default AppBootstrap;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors.bgDarkBlue,
    },
    errTitle: {
      fontSize: rs.font(18),
      fontFamily: Fonts.SemiBold,
      marginBottom: rs.moderateScale(8),
      color: Colors.textPrimary,
    },
    errMsg: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.error,
      textAlign: 'center',
      paddingHorizontal: rs.moderateScale(32),
    },
    splashOverlay: {
      ...StyleSheet.absoluteFill,
      zIndex: 9999,
    },
  });
