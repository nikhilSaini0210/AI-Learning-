import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  BORDER_RADIUS_BTN,
  CenterFabProps,
  FAB_SIZE,
  GLOW_SIZE,
  RING_SIZE,
} from './constants';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';
import { PlayIcon } from '../../assets/icons';

const CenterFab: FC<CenterFabProps> = ({ isActive, onPress }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const mountScale = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const ringRotate = useRef(new Animated.Value(0)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const activeGlow = useRef(new Animated.Value(isActive ? 1 : 0)).current;
  const iconRotate = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    Animated.spring(mountScale, {
      toValue: 1,
      friction: 5,
      tension: 80,
      delay: 300,
      useNativeDriver: true,
    }).start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    pulseRef.current = pulse;
    const timeout = setTimeout(() => pulse.start(), 800);
    return () => {
      clearTimeout(timeout);
      pulse.stop();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    Animated.timing(activeGlow, {
      toValue: isActive ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [isActive]); // eslint-disable-line react-hooks/exhaustive-deps

  const onPressIn = useCallback(() => {
    pulseAnim.stopAnimation();
    ringOpacity.setValue(0.7);
    Animated.parallel([
      Animated.spring(pressScale, {
        toValue: 0.88,
        friction: 8,
        tension: 200,
        useNativeDriver: true,
      }),
      Animated.timing(ringRotate, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(iconRotate, {
        toValue: 1,
        friction: 6,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onPressOut = useCallback(() => {
    Animated.parallel([
      Animated.spring(pressScale, {
        toValue: 1,
        friction: 5,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.timing(ringOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(iconRotate, {
        toValue: 0,
        friction: 6,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start(() => ringRotate.setValue(0));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ringDeg = useMemo(
    () =>
      ringRotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const iconDeg = useMemo(
    () =>
      iconRotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '15deg'],
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const borderColor = useMemo(
    () =>
      activeGlow.interpolate({
        inputRange: [0, 1],
        outputRange: [Colors.tabBorderL, Colors.tabBorderR],
      }),
    [Colors.tabBorderL, Colors.tabBorderR], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const glowOpacity = useMemo(
    () =>
      activeGlow.interpolate({
        inputRange: [0, 1],
        outputRange: [0.1, 0.26],
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.outerGlow, { opacity: glowOpacity }]}
        pointerEvents="none"
      >
        <Animated.View
          style={[
            styles.outerGlowInner,
            { transform: [{ scale: mountScale }, { scale: pulseAnim }] },
          ]}
          pointerEvents="none"
        />
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.spinRing,
          {
            opacity: ringOpacity,
            transform: [{ rotate: ringDeg }, { scale: mountScale }],
          },
        ]}
      />

      <Animated.View
        pointerEvents="none"
        style={[styles.btnBorder, { borderColor }]}
      />

      <TouchableWithoutFeedback
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        <Animated.View
          style={[
            styles.btn,
            { transform: [{ scale: mountScale }, { scale: pressScale }] },
          ]}
        >
          <LinearGradient
            colors={
              isActive ? Colors.gradientMainActive : Colors.gradientMainInactive
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              StyleSheet.absoluteFill,
              { borderRadius: BORDER_RADIUS_BTN },
            ]}
          />
          <LinearGradient
            colors={Colors.gradientMainLine}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.gloss}
          />
          <Animated.View
            style={[styles.icon, { transform: [{ rotate: iconDeg }] }]}
          >
            <PlayIcon c={Colors.bgDeep} s={rs.font(18)} />
          </Animated.View>
          <Text style={styles.label}>HUB</Text>
        </Animated.View>
      </TouchableWithoutFeedback>

      <Text style={[styles.tabLabel, isActive && { color: Colors.gold }]}>
        Start
      </Text>
    </View>
  );
};

export default CenterFab;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-start',
      marginTop: -rs.verticalScale(20),
    },
    outerGlow: {
      position: 'absolute',
      top: rs.verticalScale(-22),
      width: GLOW_SIZE,
      height: GLOW_SIZE,
      borderRadius: GLOW_SIZE / 2,
      backgroundColor: Colors.gold,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    outerGlowInner: {
      width: GLOW_SIZE,
      height: GLOW_SIZE,
      borderRadius: GLOW_SIZE / 2,
      backgroundColor: Colors.gold,
    },
    spinRing: {
      position: 'absolute',
      top: rs.verticalScale(-20),
      width: RING_SIZE,
      height: RING_SIZE,
      borderRadius: RING_SIZE / 2,
      borderWidth: 1.5,
      borderColor: Colors.gold,
      borderStyle: 'dashed',
    },
    btnBorder: {
      position: 'absolute',
      top: rs.verticalScale(-8),
      width: FAB_SIZE,
      height: FAB_SIZE,
      borderRadius: FAB_SIZE / 2,
      borderWidth: 2,
    },
    btn: {
      width: FAB_SIZE,
      height: FAB_SIZE,
      borderRadius: FAB_SIZE / 2,
      top: rs.verticalScale(-8),
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.6,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 14,
    },
    gloss: {
      ...StyleSheet.absoluteFill,
      borderRadius: FAB_SIZE / 2,
    },
    icon: {
      marginBottom: rs.verticalScale(1),
    },
    label: {
      fontSize: rs.font(8),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
      letterSpacing: rs.scale(1.5),
      lineHeight: rs.font(10),
    },
    tabLabel: {
      fontSize: rs.font(10),
      fontFamily: Fonts.SemiBold,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(6),
      letterSpacing: rs.scale(0.3),
    },
  });
