import { Animated, Easing, StyleSheet, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

const Particle: FC<{ x: number; y: number; size: number; delay: number }> = ({
  x,
  y,
  size,
  delay,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loopAnim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),

        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0.5,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -10,
            duration: 2600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),

        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 2600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    loopAnim.start();

    return () => {
      loopAnim.stop();
      opacity.stopAnimation();
      translateY.stopAnimation();
    };
  }, [delay, opacity, translateY]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.v1,
        {
          left: x,
          top: y,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <View
        style={[
          styles.v2,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      />
    </Animated.View>
  );
};

export default Particle;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    v1: {
      position: 'absolute',
    },
    v2: {
      backgroundColor: Colors.emerald,
    },
  });
