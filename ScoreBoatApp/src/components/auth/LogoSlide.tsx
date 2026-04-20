import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import RingIcon from '../ui/RingIcon';
import { useTheme } from '../../hooks';
import { StatBadge } from '../splash';

const LogoSlide: FC = () => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);

  const logoAnim = useRef(new Animated.Value(0)).current;
  const logoSlide = useRef(new Animated.Value(-rs.verticalScale(24))).current;
  const statsOpacity = useRef(new Animated.Value(0)).current;
  const statsY = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    const sequence = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoAnim, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(logoSlide, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(statsOpacity, {
          toValue: 1,
          duration: 360,
          delay: 120,
          useNativeDriver: true,
        }),
        Animated.spring(statsY, {
          toValue: 0,
          friction: 7,
          tension: 70,
          delay: 120,
          useNativeDriver: true,
        }),
      ]),
    ]);

    sequence.start();
    return () => sequence.stop();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const logoTransform = useMemo(() => [{ translateY: logoSlide }], []); // eslint-disable-line react-hooks/exhaustive-deps
  const statsTransform = useMemo(() => [{ translateY: statsY }], []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View
      style={[s.logoBlock, { opacity: logoAnim, transform: logoTransform }]}
    >
      <RingIcon image={require('../../assets/images/scoreboat.png')} />

      <Text style={s.logoText}>
        <Text style={s.logoScore}>Score</Text>
        <Text style={s.logoBoat}>Boat</Text>
      </Text>

      <Animated.View
        style={[
          s.statsRow,
          { opacity: statsOpacity, transform: statsTransform },
        ]}
      >
        <StatBadge
          icon="book-open-page-variant"
          label="STUDY"
          opacity={statsOpacity}
          translateY={statsY}
        />
        <View style={s.statSep} />
        <StatBadge
          icon="brain"
          label="ANALYSE"
          opacity={statsOpacity}
          translateY={statsY}
        />
        <View style={s.statSep} />
        <StatBadge
          icon="trophy-outline"
          label="ACHIEVE"
          opacity={statsOpacity}
          translateY={statsY}
        />
      </Animated.View>
    </Animated.View>
  );
};

export default LogoSlide;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    logoBlock: {
      alignItems: 'center',
      marginBottom: rs.verticalScale(28),
    },
    logoText: {
      letterSpacing: rs.scale(1.5),
      marginBottom: rs.verticalScale(6),
    },
    logoScore: {
      fontSize: rs.font(38),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      textShadowColor: Colors.goldShadowLight,
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: rs.scale(12),
    },
    logoBoat: {
      fontSize: rs.font(38),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
      textShadowColor: Colors.goldShadowStrong,
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: rs.scale(14),
    },
    tagline: {
      fontSize: rs.font(9.5),
      fontFamily: Fonts.Medium,
      color: Colors.textMuted,
      letterSpacing: rs.scale(3.5),
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: rs.verticalScale(16),
    },
    statSep: {
      width: 1.5,
      height: rs.verticalScale(22),
      backgroundColor: Colors.borderR,
      marginHorizontal: rs.moderateScale(12),
    },
  });
