import { Animated, StyleSheet, Text, View, ViewStyle } from 'react-native';
import React, { FC, ReactNode, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { EmptyIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  submessage?: string;
  message: string;
  icon?: ReactNode;
  style?: ViewStyle | ViewStyle[];
}

const SPRING_CONFIG = {
  toValue: 1,
  friction: 6,
  tension: 80,
  useNativeDriver: true,
} as const;

const SCALE_INPUT_RANGE = [0, 1];
const SCALE_OUTPUT_RANGE = [0.85, 1];

const EmptyState: FC<Props> = ({ submessage, message, style, icon }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const bounceAnim = useRef(new Animated.Value(0)).current;

  const scaleInterpolate = useMemo(
    () =>
      bounceAnim.interpolate({
        inputRange: SCALE_INPUT_RANGE,
        outputRange: SCALE_OUTPUT_RANGE,
      }),
    [bounceAnim],
  );

  useEffect(() => {
    const anim = Animated.spring(bounceAnim, SPRING_CONFIG);
    anim.start();
    return () => {
      anim.stop();
      bounceAnim.stopAnimation();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View
      style={[
        styles.wrap,
        style,
        { opacity: bounceAnim, transform: [{ scale: scaleInterpolate }] },
      ]}
    >
      {icon ? (
        <View style={styles.icon}>{icon}</View>
      ) : (
        <EmptyIcon styles={styles.icon} />
      )}
      <Text style={styles.title}>{message}</Text>
      {!!submessage && <Text style={styles.sub}>{submessage}</Text>}
    </Animated.View>
  );
};

export default EmptyState;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: rs.verticalScale(40),
    },
    icon: {
      marginBottom: rs.verticalScale(12),
    },
    title: {
      fontSize: rs.font(15),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
      textAlign: 'center',
      marginBottom: rs.verticalScale(6),
    },
    sub: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      textAlign: 'center',
    },
  });
