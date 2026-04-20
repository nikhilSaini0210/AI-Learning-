import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
  ViewStyle,
} from 'react-native';
import React, { FC, ReactNode, useEffect, useMemo, useRef } from 'react';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { usePressScale, useTheme } from '../../hooks';

interface StatCardProps {
  icon: ReactNode;
  value: string | number;
  label: string;
  accent?: string;
  onPress?: () => void;
  delay?: number;
  style?: ViewStyle;
  shimmer?: boolean;
}

const SHIMMER_TRANSLATE: [number, number] = [-rs.scale(120), rs.scale(200)];
const SHIMMER_OPACITY: [number, number, number, number] = [0, 0.15, 0.15, 0];
const ENTER_TRANSLATE: [number, number] = [rs.verticalScale(16), 0];

const StatCard: FC<StatCardProps> = ({
  icon: Icon,
  value,
  label,
  accent,
  onPress,
  delay = 0,
  style,
  shimmer = true,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { onIn, onOut, pressScale } = usePressScale();

  const enterAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const enterAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const shimmerAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  const acc = accent ?? Colors.gold;

  const translateY = useMemo(
    () =>
      enterAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ENTER_TRANSLATE,
      }),
    [enterAnim],
  );

  const shimmerTranslateX = useMemo(
    () =>
      shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: SHIMMER_TRANSLATE,
      }),
    [shimmerAnim],
  );

  const shimmerOpacity = useMemo(
    () =>
      shimmerAnim.interpolate({
        inputRange: [0, 0.3, 0.7, 1],
        outputRange: SHIMMER_OPACITY,
      }),
    [shimmerAnim],
  );

  useEffect(() => {
    enterAnimRef.current = Animated.spring(enterAnim, {
      toValue: 1,
      friction: 7,
      tension: 70,
      delay,
      useNativeDriver: true,
    });
    enterAnimRef.current.start();

    if (shimmer) {
      shimmerAnimRef.current = Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 700,
        delay: delay + 300,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      });
      shimmerAnimRef.current.start();
    }

    return () => {
      enterAnimRef.current?.stop();
      shimmerAnimRef.current?.stop();
    };
  }, [enterAnim, shimmerAnim, delay, shimmer]);

  const card = (
    <Animated.View
      style={[
        styles.card,
        style,
        {
          opacity: enterAnim,
          transform: [{ scale: pressScale }, { translateY }],
        },
      ]}
    >
      <LinearGradient
        colors={['transparent', acc, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.topLine}
      />

      {shimmer && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.shimmer,
            {
              transform: [{ translateX: shimmerTranslateX }],
              opacity: shimmerOpacity,
            },
          ]}
        />
      )}

      <View
        style={[
          styles.iconWrap,
          { borderColor: `${acc}22`, backgroundColor: `${acc}14` },
        ]}
      >
        {Icon}
      </View>

      <Text
        style={[styles.value, { color: acc }]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value ?? '—'}
      </Text>

      <Text style={styles.label} numberOfLines={2}>
        {label}
      </Text>
    </Animated.View>
  );

  if (!onPress) return card;

  return (
    <TouchableWithoutFeedback
      onPress={onPress}
      onPressIn={onIn}
      onPressOut={onOut}
    >
      {card}
    </TouchableWithoutFeedback>
  );
};

export default StatCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(16),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      paddingHorizontal: rs.scale(12),
      paddingVertical: rs.verticalScale(14),
      alignItems: 'center',
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.06,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
    },
    topLine: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: rs.verticalScale(1.5),
    },
    shimmer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: rs.scale(80),
      backgroundColor: Colors.white,
      transform: [{ skewX: '-20deg' }],
    },
    iconWrap: {
      width: rs.scale(36),
      height: rs.scale(36),
      borderRadius: rs.scale(18),
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: rs.verticalScale(8),
    },
    value: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      marginBottom: rs.verticalScale(2),
      letterSpacing: rs.scale(-0.5),
    },
    label: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Medium,
      color: Colors.textMuted,
      textAlign: 'center',
      lineHeight: rs.font(14),
    },
  });
