import { Animated, Easing, Image, StyleSheet } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

const PARTICLE_POSITIONS = [
  { x: -60, y: -80 },
  { x: 60, y: -80 },
  { x: -90, y: -20 },
  { x: 90, y: -20 },
  { x: -40, y: -110 },
  { x: 40, y: -110 },
] as const;

const PARTICLE_SIZES = [10, 8, 12, 7, 9, 11] as const;
const PARTICLE_COUNT = 6;

const AnimatedLogo: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const boatTranslateY = useRef(new Animated.Value(0)).current;
  const boatRotate = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const particleAnims = useRef(
    Array.from({ length: PARTICLE_COUNT }, () => ({
      opacity: new Animated.Value(0),
      translateY: new Animated.Value(0),
      translateX: new Animated.Value(0),
      scale: new Animated.Value(0),
    })),
  ).current;

  useEffect(() => {
    const animations: Animated.CompositeAnimation[] = [];

    const entryAnim = Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    const floatAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(boatTranslateY, {
          toValue: -18,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(boatTranslateY, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const rotateAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(boatRotate, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(boatRotate, {
          toValue: -1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(boatRotate, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    entryAnim.start();
    floatAnim.start();
    rotateAnim.start();

    animations.push(entryAnim, floatAnim, rotateAnim);

    particleAnims.forEach((p, i) => {
      const pos = PARTICLE_POSITIONS[i];
      const delay = i * 300;

      const particleAnim = Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(p.opacity, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(p.scale, {
              toValue: 1,
              duration: 300,
              easing: Easing.out(Easing.back(2)),
              useNativeDriver: true,
            }),
            Animated.timing(p.translateX, {
              toValue: pos.x,
              duration: 1000,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(p.translateY, {
              toValue: pos.y,
              duration: 1000,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(p.opacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.parallel([
            Animated.timing(p.translateX, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(p.translateY, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(p.scale, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
          Animated.delay(1800 - delay),
        ]),
      );

      particleAnim.start();
      animations.push(particleAnim);
    });

    return () => {
      animations.forEach(anim => anim.stop());

      [boatTranslateY, boatRotate, scaleAnim, opacityAnim].forEach(anim =>
        anim.stopAnimation(),
      );

      particleAnims.forEach(p => {
        p.opacity.stopAnimation();
        p.translateX.stopAnimation();
        p.translateY.stopAnimation();
        p.scale.stopAnimation();
      });
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const boatRotateInterpolate = useMemo(
    () =>
      boatRotate.interpolate({
        inputRange: [-1, 1],
        outputRange: ['-4deg', '4deg'],
      }),
    [boatRotate],
  );

  const { particleColors } = Colors;

  return (
    <Animated.View
      style={[
        styles.centerContainer,
        { opacity: opacityAnim, transform: [{ scale: scaleAnim }] },
      ]}
    >
      {particleAnims.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            styles.particle,
            {
              width: PARTICLE_SIZES[i],
              height: PARTICLE_SIZES[i],
              borderRadius: PARTICLE_SIZES[i] / 2,
              backgroundColor: particleColors[i],
              opacity: p.opacity,
              transform: [
                { translateX: p.translateX },
                { translateY: p.translateY },
                { scale: p.scale },
              ],
            },
          ]}
        />
      ))}

      <Animated.View
        style={{
          transform: [
            { translateY: boatTranslateY },
            { rotate: boatRotateInterpolate },
          ],
        }}
      >
        <Image
          source={require('../../assets/images/scoreboat.png')}
          style={styles.boatImage}
          resizeMode="contain"
        />
      </Animated.View>
    </Animated.View>
  );
};

export default AnimatedLogo;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    centerContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 280,
      height: 280,
    },
    boatImage: {
      width: 200,
      height: 200,
    },
    particle: {
      position: 'absolute',
      shadowColor: Colors.logoBorder,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 6,
      elevation: 8,
    },
  });
