import { Animated, Easing, StyleSheet, Text } from 'react-native';
import React, { FC, memo, useEffect, useMemo, useRef } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';
import { PixIcon } from '../../assets/icons';

interface Props {
  totalSteps: string;
  stepNo: string;
}

const ANIMATION_CONFIG = {
  duration: 300,
  easing: Easing.out(Easing.cubic),
  useNativeDriver: true,
} as const;

const INITIAL_SLIDE = -rs.verticalScale(16);

const GRADIENT_START = { x: 0, y: 0 };
const GRADIENT_END = { x: 1, y: 0 };

const StepBadge: FC<Props> = memo(({ totalSteps, stepNo }) => {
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

  const label = `Step ${stepNo} of ${totalSteps}`;

  return (
    <Animated.View
      style={[
        s.badgeWrap,
        { opacity: badgeAnim, transform: [{ translateY: badgeSlide }] },
      ]}
    >
      <LinearGradient
        colors={Colors.goldGradientFade}
        start={GRADIENT_START}
        end={GRADIENT_END}
        style={s.badge}
      >
        <PixIcon c={Colors.gold} s={rs.font(8)} styles={s.badgeIcon} />
        <Text style={s.badgeText}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
});

StepBadge.displayName = 'StepBadge';

export default StepBadge;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    badgeWrap: { alignItems: 'center', marginBottom: rs.verticalScale(20) },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(5),
      borderRadius: rs.moderateScale(20),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
    },
    badgeIcon: {
      marginBottom: rs.moderateScale(1.5),
    },
    badgeText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
      letterSpacing: rs.scale(0.5),
    },
  });
