import { Animated, Easing } from 'react-native';
import { rs } from '../../utils';

export const SECTION_HEADER_STYLE_TOP = {
  marginTop: rs.verticalScale(8),
  marginBottom: rs.verticalScale(12),
};

export const SECTION_HEADER_STYLE = { marginBottom: rs.verticalScale(12) };

export const ANIM_CONFIG = {
  duration: 320,
  easing: Easing.out(Easing.cubic),
  useNativeDriver: true,
} as const;

export const makeSlide = (anim: Animated.Value) => ({
  opacity: anim,
  transform: [
    {
      translateY: anim.interpolate({
        inputRange: [0, 1],
        outputRange: [rs.verticalScale(16), 0],
      }),
    },
  ],
});
