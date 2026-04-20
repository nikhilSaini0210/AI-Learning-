import React, { FC, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNetworkMonitor } from '../hooks/useNetworkMonitor';
import { useTheme } from '../hooks';
import { AppColors, Fonts } from '../constants';
import { rs } from '../utils';
import { useNetworkStore } from '../store';
import {
  WifiAlert,
  WifiOffIcon,
  WifiOn,
  WifiStrength1,
  WifiStrength2,
  WifiStrength3,
  WifiStrength4,
} from '../assets/icons';
import { AppButton, HairLine } from '../components/ui';

const BAR_HEIGHT = rs.verticalScale(44);

const useSafeInsets = () => {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
};

const SlowOverlay: FC<{
  colors: AppColors;
  styles: ReturnType<typeof getStyles>;
  strength: number;
}> = ({ colors, styles, strength }) => {
  const pulse = useRef(new Animated.Value(1)).current;
  const fadeIcon = useRef(new Animated.Value(0)).current;
  const prevStrength = useRef(strength);
  const strengthAnim = useRef(new Animated.Value(strength)).current;

  useEffect(() => {
    Animated.timing(fadeIcon, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.18,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [fadeIcon, pulse]);

  useEffect(() => {
    if (prevStrength.current !== strength) {
      prevStrength.current = strength;
      Animated.sequence([
        Animated.timing(strengthAnim, {
          toValue: strength,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [strength, strengthAnim]);

  const strengthColor =
    strength <= 1
      ? colors.error
      : strength === 2
      ? colors.warning
      : strength === 3
      ? colors.limit
      : colors.success;

  return (
    <View style={styles.slowOverlay}>
      <View style={styles.slowBg} />
      <Animated.View
        style={[
          styles.slowIconWrap,
          {
            opacity: fadeIcon,
            transform: [{ scale: pulse }],
          },
        ]}
      >
        {getStrengthIcon(strength, rs.font(42), strengthColor)}
      </Animated.View>
    </View>
  );
};

const OfflineSheet: FC<{
  colors: AppColors;
  styles: ReturnType<typeof getStyles>;
  insets: { bottom: number };
  onRetry: () => void;
}> = ({ colors, styles, insets, onRetry }) => {
  const iconBounce = useRef(new Animated.Value(0)).current;
  const sheetAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    Animated.spring(sheetAnim, {
      toValue: 0,
      friction: 9,
      tension: 70,
      useNativeDriver: false,
    }).start();

    Animated.sequence([
      Animated.delay(200),
      Animated.spring(iconBounce, {
        toValue: 1,
        bounciness: 14,
        speed: 10,
        useNativeDriver: true,
      }),
    ]).start();
  }, [iconBounce, sheetAnim]);

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          paddingBottom: insets.bottom + rs.verticalScale(16),
          transform: [{ translateY: sheetAnim }],
        },
      ]}
    >
      <HairLine hairLineStyle={styles.hairline} />
      <View style={styles.sheetHandle} />

      <Animated.View
        style={[
          styles.sheetIconWrap,
          {
            transform: [{ scale: iconBounce }],
          },
        ]}
      >
        <WifiOffIcon s={rs.font(36)} c={colors.error} />
      </Animated.View>

      <View style={styles.contWrap}>
        <View style={styles.textWrap}>
          <Text style={styles.sheetTitle}>No Internet Connection</Text>
          <Text style={styles.sheetSubtitle}>
            Please check your Wi-Fi or mobile data and try again.
          </Text>
        </View>

        <AppButton onPress={onRetry} label="Try again" variant="primary" />
      </View>
    </Animated.View>
  );
};

const OnlineBar: FC<{
  styles: ReturnType<typeof getStyles>;
  insets: { top: number };
  colors: AppColors;
  strength: number;
}> = ({ styles, insets, colors, strength }) => {
  const slideY = useRef(new Animated.Value(-(BAR_HEIGHT + insets.top))).current;

  useEffect(() => {
    Animated.spring(slideY, {
      toValue: 0,
      bounciness: 4,
      speed: 14,
      useNativeDriver: true,
    }).start();
    const timer = setTimeout(() => {
      Animated.timing(slideY, {
        toValue: -(BAR_HEIGHT + insets.top),
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        useNetworkStore.getState().setVisible(false);
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [insets.top, slideY]);

  return (
    <Animated.View
      style={[
        styles.onlineBar,
        {
          paddingTop: insets.top,
          height: BAR_HEIGHT + insets.top,
          transform: [{ translateY: slideY }],
        },
      ]}
    >
      <View style={styles.onlineContent}>
        {getStrengthOnlineIcon(strength, rs.font(16), colors.white)}
        <Text style={styles.onlineText}>Back online</Text>
      </View>
    </Animated.View>
  );
};

const getStrengthIcon = (strength: number, size: number, color: string) => {
  const props = { s: size, c: color };
  if (strength <= 1) return <WifiAlert {...props} />;
  if (strength === 2) return <WifiStrength1 {...props} />;
  if (strength === 3) return <WifiStrength2 {...props} />;
  if (strength === 4) return <WifiStrength3 {...props} />;
  return <WifiStrength4 {...props} />;
};

const getStrengthOnlineIcon = (strength: number, size: number, color: string) => {
  const props = { s: size, c: color };
  if (strength <= 1) return <WifiStrength1 {...props} />;
  if (strength === 2) return <WifiStrength2 {...props} />;
  if (strength === 3) return <WifiStrength3 {...props} />;
  if (strength === 4) return <WifiStrength4 {...props} />;
  return <WifiOn {...props} />;
};

const NetworkContainer: FC = () => {
  const { refreshNet } = useNetworkMonitor();
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const insets = useSafeInsets();
  const { status, isVisible, strength } = useNetworkStore();

  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible, backdropAnim]);

  const handleRetry = async () => {
    await refreshNet();
  };

  if (!isVisible) return null;

  if (status === 'online') {
    return (
      <View style={[styles.root, styles.root1]} pointerEvents="box-none">
        <OnlineBar
          styles={styles}
          insets={insets}
          colors={Colors}
          strength={strength}
        />
      </View>
    );
  }

  return (
    <Modal
      visible={isVisible}
      transparent
      statusBarTranslucent
      animationType="none"
    >
      <View style={styles.root} pointerEvents="box-none">
        {status === 'slow' && (
          <>
            <TouchableWithoutFeedback>
              <Animated.View
                style={[styles.backdropOff, { opacity: backdropAnim }]}
              />
            </TouchableWithoutFeedback>
            <SlowOverlay colors={Colors} styles={styles} strength={strength} />
          </>
        )}

        {status === 'offline' && (
          <>
            <TouchableWithoutFeedback>
              <Animated.View
                style={[styles.backdropOff, { opacity: backdropAnim }]}
              />
            </TouchableWithoutFeedback>
            <OfflineSheet
              colors={Colors}
              styles={styles}
              insets={insets}
              onRetry={handleRetry}
            />
          </>
        )}
      </View>
    </Modal>
  );
};

export default NetworkContainer;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    root: {
      ...StyleSheet.absoluteFill,
    },

    root1: {
      zIndex: 99999,
    },

    backdropOff: {
      ...StyleSheet.absoluteFill,
      backgroundColor: Colors.backDropBg,
    },

    sheet: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: Colors.bgCard,
      borderTopLeftRadius: rs.moderateScale(28),
      borderTopRightRadius: rs.moderateScale(28),
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.4,
      shadowRadius: rs.scale(28),
      shadowOffset: { width: 0, height: -rs.verticalScale(6) },
      elevation: 28,
    },
    hairline: {
      marginBottom: rs.verticalScale(0),
      height: rs.verticalScale(1.5),
    },
    sheetHandle: {
      alignSelf: 'center',
      width: rs.scale(40),
      height: rs.verticalScale(4),
      borderRadius: rs.scale(2),
      backgroundColor: Colors.tabBorder,
      marginTop: rs.verticalScale(10),
    },
    sheetIconWrap: {
      width: rs.moderateScale(72),
      height: rs.moderateScale(72),
      borderRadius: rs.moderateScale(36),
      backgroundColor: Colors.destructiveBg,
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: rs.verticalScale(30),
    },
    contWrap: {
      paddingHorizontal: rs.scale(16),
    },
    textWrap: {
      marginBottom: rs.verticalScale(15),
    },
    sheetTitle: {
      fontSize: rs.font(18),
      fontFamily: Fonts.SemiBold,
      color: Colors.textPrimary,
      textAlign: 'center',
      marginBottom: rs.verticalScale(8),
    },
    sheetSubtitle: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      textAlign: 'center',
      lineHeight: rs.font(20),
      marginBottom: rs.verticalScale(24),
    },

    slowOverlay: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    slowBg: {
      ...StyleSheet.absoluteFill,
    },
    slowIconWrap: {
      width: rs.moderateScale(100),
      height: rs.moderateScale(100),
      borderRadius: rs.moderateScale(50),
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: rs.verticalScale(16),
    },

    onlineBar: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: Colors.success,
      justifyContent: 'flex-end',
    },
    onlineContent: {
      height: BAR_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.moderateScale(8),
    },
    onlineText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Medium,
      color: Colors.white,
      letterSpacing: 0.2,
    },
  });
