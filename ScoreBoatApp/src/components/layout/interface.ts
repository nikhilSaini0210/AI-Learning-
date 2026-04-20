import { Animated } from 'react-native';

export type AnimatedTransformMember =
  | { scale: Animated.AnimatedInterpolation<number> }
  | { rotate: Animated.AnimatedInterpolation<string> };

export type IconAnimatedStyle = {
  opacity: Animated.Value;
  transform: AnimatedTransformMember[];
};

export type CellData = { key: string; top: number; left: number };
