import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import { GridOverlay, Particle, StatBadge } from '../../components/splash';
import { DescriptionIcon, ShieldIcon } from '../../assets/icons';
import { useDeviceInfo, useTheme } from '../../hooks';
import { universalStyles } from '../../styles';
import { PARTICLES } from './constants';
import { useUiStore } from '../../store';

const SplashScreen: FC = () => {
  const { appLoading } = useUiStore();
  const { appVersion, buildNumber } = useDeviceInfo();
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);

  const gridOpacity = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.72)).current;
  const logoFloat = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(20)).current;
  const dividerOpac = useRef(new Animated.Value(0)).current;
  const dividerWidth = useRef(new Animated.Value(0)).current;
  const statsOpacity = useRef(new Animated.Value(0)).current;
  const statsY = useRef(new Animated.Value(14)).current;
  const taglineOpac = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(12)).current;
  const dotsOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const introAnimation = Animated.sequence([
      Animated.timing(gridOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),

      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(titleY, {
          toValue: 0,
          friction: 7,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(dividerOpac, {
          toValue: 1,
          duration: 300,
          delay: 100,
          useNativeDriver: true,
        }),
        Animated.timing(dividerWidth, {
          toValue: 1,
          duration: 600,
          delay: 150,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),

      Animated.parallel([
        Animated.timing(statsOpacity, {
          toValue: 1,
          duration: 360,
          useNativeDriver: true,
        }),
        Animated.spring(statsY, {
          toValue: 0,
          friction: 7,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(dotsOpacity, {
          toValue: 1,
          duration: 300,
          delay: 100,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(taglineOpac, {
          toValue: 1,
          duration: 380,
          useNativeDriver: true,
        }),
        Animated.spring(taglineY, {
          toValue: 0,
          friction: 7,
          tension: 70,
          useNativeDriver: true,
        }),
      ]),
    ]);

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(logoFloat, {
          toValue: -6,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(logoFloat, {
          toValue: 0,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    introAnimation.start(() => {
      floatLoop.start();
    });

    return () => {
      introAnimation.stop();
      floatLoop.stop();
      logoFloat.stopAnimation();
    };
  }, [
    dividerOpac,
    dividerWidth,
    dotsOpacity,
    gridOpacity,
    logoFloat,
    logoOpacity,
    logoScale,
    statsOpacity,
    statsY,
    taglineOpac,
    taglineY,
    titleOpacity,
    titleY,
  ]);

  const dividerWidthInterp = dividerWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={s.screen}>
      <LinearGradient
        colors={[Colors.bg0, Colors.bg1, Colors.bg2, Colors.bg1, Colors.bg0]}
        locations={[0, 0.2, 0.5, 0.75, 1]}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={s.centreGlow} pointerEvents="none" />

      <LinearGradient
        colors={Colors.splashGradient}
        style={s.topGlow}
        pointerEvents="none"
      />

      <GridOverlay opacity={gridOpacity} />

      {PARTICLES.map((pt, i) => (
        <Particle key={i} {...pt} />
      ))}

      <View style={s.content}>
        <Animated.View style={[s.topLabel, { opacity: statsOpacity }]}>
          <ShieldIcon s={rs.font(9)} c={Colors.emerald} />
          <Text style={s.topLabelText}>AI-POWERED LEARNING</Text>
        </Animated.View>

        <Animated.View
          style={[
            s.magTop,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }, { translateY: logoFloat }],
            },
          ]}
        >
          <View style={s.logoWrap}>
            <View style={s.logoRingAmber} />
            <View style={s.logoRingEmerald} />
            <View style={[s.tick, s.tickTL]} />
            <View style={[s.tick, s.tickTR]} />
            <View style={[s.tick, s.tickBL]} />
            <View style={[s.tick, s.tickBR]} />
            <Image
              source={require('../../assets/images/scoreboat.png')}
              style={s.logoImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        <Animated.View
          style={[
            s.m2,
            {
              opacity: titleOpacity,
              transform: [{ translateY: titleY }],
            },
          ]}
        >
          <Text style={s.title}>
            <Text style={s.titleScore}>Score</Text>
            <Text style={s.titleBoat}>Boat</Text>
          </Text>
        </Animated.View>

        <Animated.View style={[s.dividerWrap, { opacity: dividerOpac }]}>
          <Animated.View style={[s.vh1, { width: dividerWidthInterp }]}>
            <LinearGradient
              colors={[
                'transparent',
                Colors.emerald,
                Colors.gold,
                Colors.emerald,
                'transparent',
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={universalStyles.flex}
            />
          </Animated.View>
        </Animated.View>

        <Animated.View
          style={[
            s.statsRow,
            { opacity: statsOpacity, transform: [{ translateY: statsY }] },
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

        <Animated.Text
          style={[
            s.tagline,
            {
              opacity: taglineOpac,
              transform: [{ translateY: taglineY }],
            },
          ]}
        >
          Your Journey to Better Scores Starts Here.
        </Animated.Text>

        <Animated.View style={[s.examRow, { opacity: taglineOpac }]}>
          <View style={s.examBadge}>
            <DescriptionIcon s={rs.font(9)} c={Colors.gold} />
            <Text style={s.examBadgeText}>EXAM PREPARATION</Text>
          </View>
        </Animated.View>
      </View>

      <View style={s.appLoading}>
        <Text style={s.version}>
          v{appVersion} ({buildNumber})
        </Text>
        {appLoading && <ActivityIndicator color={Colors.gold} size="small" />}
      </View>

      <LinearGradient
        colors={[...Colors.splashGradient].reverse()}
        style={s.bottomVignette}
        pointerEvents="none"
      />
    </View>
  );
};

export default SplashScreen;

const LOGO_SIZE = 148;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: Colors.bg0,
    },

    magTop: {
      marginTop: rs.verticalScale(16),
    },

    centreGlow: {
      position: 'absolute',
      alignSelf: 'center',
      top: rs.screenHeight * rs.verticalScale(0.2),
      width: rs.screenWidth * rs.verticalScale(0.75),
      height: rs.screenWidth * rs.verticalScale(0.75),
      borderRadius: rs.screenWidth * rs.verticalScale(0.75),
      backgroundColor: Colors.glowBg,
    },

    topGlow: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: rs.screenHeight * rs.verticalScale(0.25),
    },

    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingBottom: rs.verticalScale(32),
      paddingHorizontal: rs.moderateScale(24),
    },

    topLabel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      backgroundColor: Colors.topBg,
      borderWidth: rs.moderateScale(1),
      borderColor: Colors.topBorder,
      borderRadius: rs.scale(20),
      paddingHorizontal: rs.moderateScale(8),
      paddingVertical: rs.verticalScale(5),
      marginBottom: rs.verticalScale(8),
    },

    topLabelText: {
      fontSize: rs.font(9),
      fontFamily: Fonts.Bold,
      color: Colors.emerald,
      letterSpacing: rs.scale(0.1),
    },

    logoWrap: {
      width: rs.verticalScale(LOGO_SIZE),
      height: rs.verticalScale(LOGO_SIZE),
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },

    logoRingAmber: {
      position: 'absolute',
      width: rs.verticalScale(LOGO_SIZE),
      height: rs.verticalScale(LOGO_SIZE),
      borderRadius: rs.verticalScale(LOGO_SIZE) / 2,
      borderWidth: rs.scale(1),
      borderColor: Colors.goldBorder,
    },

    logoRingEmerald: {
      position: 'absolute',
      width: rs.verticalScale(LOGO_SIZE) - 12,
      height: rs.verticalScale(LOGO_SIZE) - 12,
      borderRadius: (rs.verticalScale(LOGO_SIZE) - 12) / 2,
      borderWidth: 0.8,
      borderColor: Colors.borderR,
    },

    logoImage: {
      width: rs.verticalScale(116),
      height: rs.verticalScale(116),
    },

    tick: {
      position: 'absolute',
      width: rs.scale(10),
      height: rs.scale(10),
      borderColor: Colors.emerald,
      opacity: 0.55,
    },

    tickTL: {
      top: rs.verticalScale(10),
      left: rs.moderateScale(10),
      borderTopWidth: 1.5,
      borderLeftWidth: 1.5,
    },

    tickTR: {
      top: rs.verticalScale(10),
      right: rs.moderateScale(10),
      borderTopWidth: 1.5,
      borderRightWidth: 1.5,
    },

    tickBL: {
      bottom: rs.verticalScale(10),
      left: rs.moderateScale(10),
      borderBottomWidth: 1.5,
      borderLeftWidth: 1.5,
    },

    tickBR: {
      bottom: rs.verticalScale(10),
      right: rs.moderateScale(10),
      borderBottomWidth: 1.5,
      borderRightWidth: 1.5,
    },

    m2: {
      marginTop: rs.verticalScale(24),
      alignItems: 'center',
    },

    title: {
      letterSpacing: 1.5,
    },
    titleScore: {
      fontSize: rs.font(40),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
    },
    titleBoat: {
      fontSize: rs.font(40),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },

    dividerWrap: {
      marginTop: rs.verticalScale(14),
      marginBottom: rs.verticalScale(18),
      width: '60%',
      height: 1,
      overflow: 'hidden',
    },

    vh1: {
      height: '100%',
    },

    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 0,
      marginBottom: rs.verticalScale(16),
    },

    statSep: {
      width: 1.5,
      height: rs.verticalScale(22),
      backgroundColor: Colors.borderR,
      marginHorizontal: rs.moderateScale(12),
    },

    tagline: {
      fontSize: rs.font(13),
      color: Colors.textMuted,
      fontFamily: Fonts.Italic,
      letterSpacing: 0.5,
      textAlign: 'center',
      paddingHorizontal: rs.moderateScale(20),
      marginBottom: rs.verticalScale(14),
      lineHeight: rs.scale(20),
    },

    examRow: {
      alignItems: 'center',
    },
    examBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(5),
      borderWidth: 1,
      borderColor: Colors.goldBorder,
      borderRadius: rs.scale(4),
      paddingHorizontal: rs.moderateScale(10),
      paddingVertical: rs.verticalScale(4),
      backgroundColor: Colors.courseBgR,
    },

    examBadgeText: {
      fontSize: rs.font(9),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
      letterSpacing: 2,
    },

    appLoading: {
      position: 'absolute',
      bottom: rs.verticalScale(30),
      left: 0,
      right: 0,
    },

    version: {
      color: Colors.textMuted,
      fontFamily: Fonts.Regular,
      textAlign: 'center',
      fontSize: rs.font(11),
      marginBottom: rs.verticalScale(4),
    },

    bottomVignette: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: rs.screenHeight * rs.verticalScale(0.25),
    },
  });
