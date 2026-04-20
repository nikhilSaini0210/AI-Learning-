import { Animated, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { getInitialName, rs } from '../../utils';
import { greetingFor, HERO_ANIM_CONFIG, ORB_ANIM_CONFIG } from './contsants';
import PlanBadge from '../ui/PlanBadge';
import { useAuth, useTheme } from '../../hooks';
import { HairLine } from '../ui';
import Robot from '../../assets/icons/Robot';
import { HandWave, TargetIcon } from '../../assets/icons';

const HeroGreeting: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { user } = useAuth();

  const heroAnim = useRef(new Animated.Value(0)).current;
  const orbScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.timing(heroAnim, HERO_ANIM_CONFIG);
    anim.start();
    return () => {
      anim.stop();
      heroAnim.setValue(0);
    };
  }, [heroAnim]);

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(orbScale, { toValue: 1.12, ...ORB_ANIM_CONFIG }),
        Animated.timing(orbScale, { toValue: 1, ...ORB_ANIM_CONFIG }),
      ]),
    );
    anim.start();
    return () => {
      anim.stop();
      orbScale.setValue(1);
    };
  }, [orbScale]);

  const heroStyle = useMemo(
    () => ({
      opacity: heroAnim,
      transform: [
        {
          translateY: heroAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [-rs.verticalScale(16), 0],
          }),
        },
      ],
    }),
    [heroAnim],
  );

  const isFree = user?.planType === 'FREE';
  const displayName = getInitialName(user?.username ?? 'User');
  const subText = isFree
    ? 'Upgrade to unlock more AI exams'
    : 'Your AI study partner is ready';

  return (
    <Animated.View style={[styles.wrap, heroStyle]}>
      <LinearGradient
        colors={Colors.gradientHero}
        style={styles.card}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <HairLine style={styles.hairline} />
        <View style={styles.inner}>
          <View style={styles.left}>
            <Text style={styles.greeting}>{greetingFor()},</Text>
            <View style={styles.nameCon}>
              <Text style={styles.name}>{displayName}</Text>
              <HandWave s={rs.font(16)} styles={styles.handWave} />
            </View>

            <View style={styles.badgeRow}>
              <PlanBadge plan={user?.planType} size="sm" />
              {user?.exam?.title ? (
                <View style={styles.examPill}>
                  <TargetIcon s={rs.font(9)} />
                  <Text style={styles.examPillText}>{user.exam.title}</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.sub}>{subText}</Text>
          </View>

          <Animated.View
            style={[styles.orb, { transform: [{ scale: orbScale }] }]}
          >
            <Robot s={rs.scale(100)} />
          </Animated.View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

export default HeroGreeting;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      marginBottom: rs.verticalScale(20),
    },
    card: {
      borderRadius: rs.moderateScale(22),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.08,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 6,
    },
    hairline: {
      height: rs.verticalScale(1.5),
      marginBottom: rs.verticalScale(0),
    },
    inner: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: rs.scale(18),
      gap: rs.scale(12),
    },
    left: { flex: 1 },
    greeting: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(2),
    },
    nameCon: {
      flexDirection: 'row',
      gap: rs.scale(8),
      alignItems: 'center',
    },
    name: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(8),
    },
    handWave: {
      marginBottom: rs.verticalScale(8),
    },
    badgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
      marginBottom: rs.verticalScale(8),
    },
    examPill: {
      backgroundColor: Colors.goldBg,
      borderRadius: rs.scale(20),
      borderWidth: 1,
      borderColor: Colors.goldBorder,
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(2),
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.scale(2),
    },
    examPillText: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
      marginTop: rs.verticalScale(1),
    },
    sub: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    orb: {
      alignItems: 'center',
      justifyContent: 'center',
      width: rs.scale(110),
      height: rs.scale(110),
      borderRadius: rs.scale(56),
      overflow: 'hidden',
    },
  });
