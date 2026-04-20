import { Animated, Easing, StyleSheet } from 'react-native';
import React, { FC, useEffect, useRef } from 'react';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';
import { RIPPLE_SIZE } from './constants';

const Ripple: FC<{ trigger: number }> = ({ trigger }) => {
  const { Colors } = useTheme();
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (trigger === 0) return;
    scale.setValue(0);
    opacity.setValue(0.45);
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [trigger]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles(Colors).circle, { transform: [{ scale }], opacity }]}
    />
  );
};

const styles = (Colors: AppColors) =>
  StyleSheet.create({
    circle: {
      position: 'absolute',
      width: RIPPLE_SIZE,
      height: RIPPLE_SIZE,
      borderRadius: RIPPLE_SIZE / 2,
      backgroundColor: Colors.gold,
      alignSelf: 'center',
      top: rs.verticalScale(-6),
    },
  });

export default Ripple;
