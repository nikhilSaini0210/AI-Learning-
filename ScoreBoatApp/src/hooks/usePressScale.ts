import { useRef } from 'react';
import { Animated } from 'react-native';

export const usePressScale = (initialValue: number = 1) => {
  const pressScale = useRef(new Animated.Value(initialValue)).current;

  const animateTo = (toValue: number, friction: number, tension: number) => {
    pressScale.stopAnimation();
    Animated.spring(pressScale, {
      toValue,
      friction,
      tension,
      useNativeDriver: true,
    }).start();
  };

  const onIn = () => animateTo(0.96, 8, 200);
  const onOut = () => animateTo(1, 6, 150);

  return {
    pressScale,
    onIn,
    onOut,
    animatedStyle: {
      transform: [{ pressScale }],
    },
  };
};
