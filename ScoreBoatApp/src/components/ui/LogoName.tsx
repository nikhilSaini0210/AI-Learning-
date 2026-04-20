import { Animated, Easing, StyleSheet, Text } from 'react-native';
import React, { FC, memo, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

const ANIMATION_CONFIG = {
  duration: 300,
  easing: Easing.out(Easing.cubic),
  useNativeDriver: true,
} as const;

const INITIAL_SLIDE = -rs.verticalScale(16);

const LogoName: FC = memo(() => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const badgeAnim = useRef(new Animated.Value(0)).current;
  const badgeSlide = useRef(new Animated.Value(INITIAL_SLIDE)).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(badgeAnim, { ...ANIMATION_CONFIG, toValue: 1 }),
      Animated.timing(badgeSlide, { ...ANIMATION_CONFIG, toValue: 0 }),
    ]);

    animation.start();

    return () => {
      animation.stop();
      badgeAnim.setValue(0);
      badgeSlide.setValue(INITIAL_SLIDE);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View
      style={[
        s.logoRow,
        { opacity: badgeAnim, transform: [{ translateY: badgeSlide }] },
      ]}
    >
      <Text style={s.logoScore}>Score</Text>
      <Text style={s.logoBoat}>Boat</Text>
    </Animated.View>
  );
});

LogoName.displayName = 'LogoName';

export default LogoName;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    logoRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginBottom: rs.verticalScale(18),
    },
    logoScore: {
      fontSize: rs.font(26),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
    },
    logoBoat: {
      fontSize: rs.font(26),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
      textShadowColor: Colors.goldShadowStrong,
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: rs.scale(10),
    },
  });
