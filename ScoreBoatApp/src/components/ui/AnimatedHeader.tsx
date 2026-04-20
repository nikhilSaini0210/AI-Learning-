import { Animated, Easing, StyleSheet } from 'react-native';
import React, { FC, ReactNode, useEffect, useRef, memo } from 'react';
import { rs } from '../../utils';

interface Props {
  children: ReactNode;
}

const ANIMATION_CONFIG = {
  duration: 360,
  easing: Easing.out(Easing.cubic),
  useNativeDriver: true,
} as const;

const INITIAL_SLIDE = -rs.verticalScale(20);

const AnimatedHeader: FC<Props> = memo(({ children }) => {
  const headerAnim = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(INITIAL_SLIDE)).current;
  const animation = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    animation.current = Animated.parallel([
      Animated.timing(headerAnim, { ...ANIMATION_CONFIG, toValue: 1 }),
      Animated.timing(headerSlide, { ...ANIMATION_CONFIG, toValue: 0 }),
    ]);

    animation.current.start();

    return () => {
      animation.current?.stop();
      headerAnim.setValue(0);
      headerSlide.setValue(INITIAL_SLIDE);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View
      style={[
        styles.header,
        {
          opacity: headerAnim,
          transform: [{ translateY: headerSlide }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
});

AnimatedHeader.displayName = 'AnimatedHeader';

export default AnimatedHeader;

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: rs.verticalScale(24),
  },
});
