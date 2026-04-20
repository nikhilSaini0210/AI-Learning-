import { Animated, Easing, StyleSheet, Text } from 'react-native';
import React, { FC, memo, useEffect, useMemo, useRef } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

interface Props {
  title: string;
  subtitle: string;
  isOnBord?: boolean;
}

const ANIMATION_CONFIG = {
  duration: 360,
  easing: Easing.out(Easing.cubic),
  useNativeDriver: true,
} as const;

const INITIAL_SLIDE = -rs.verticalScale(20);

const GRADIENT_START = { x: 0, y: 0 };
const GRADIENT_END = { x: 1, y: 0 };

const TitleBlock: FC<Props> = memo(({ title, subtitle, isOnBord = true }) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const titleAnim = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(INITIAL_SLIDE)).current;
  const dividerColors = useMemo(
    () => ['transparent', Colors.goldDim, 'transparent'],
    [Colors.goldDim],
  );

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(titleAnim, { ...ANIMATION_CONFIG, toValue: 1 }),
      Animated.timing(titleSlide, { ...ANIMATION_CONFIG, toValue: 0 }),
    ]);

    animation.start();

    return () => {
      animation.stop();
      titleAnim.setValue(0);
      titleSlide.setValue(INITIAL_SLIDE);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View
      style={[
        s.titleBlock,
        { opacity: titleAnim, transform: [{ translateY: titleSlide }] },
      ]}
    >
      {isOnBord && (
        <>
          <Text style={s.completeTitle}>Complete your profile</Text>
          <Text style={s.completeSubtitle}>
            Just a few more details to get you started
          </Text>
          <LinearGradient
            colors={dividerColors}
            start={GRADIENT_START}
            end={GRADIENT_END}
            style={s.divider}
          />
        </>
      )}
      <Text style={s.selectTitle}>{title}</Text>
      <Text style={s.selectSubtitle}>{subtitle}</Text>
    </Animated.View>
  );
});

TitleBlock.displayName = 'TitleBlock';

export default TitleBlock;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    titleBlock: {
      alignItems: 'center',
      marginBottom: rs.verticalScale(24),
    },
    completeTitle: {
      fontSize: rs.font(24),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      textAlign: 'center',
      marginBottom: rs.verticalScale(6),
    },
    completeSubtitle: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      textAlign: 'center',
      marginBottom: rs.verticalScale(20),
      lineHeight: rs.font(21),
    },
    divider: {
      width: rs.wp(55),
      height: rs.verticalScale(1),
      marginBottom: rs.verticalScale(20),
    },
    selectTitle: {
      fontSize: rs.font(28),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      textAlign: 'center',
      marginBottom: rs.verticalScale(6),
    },
    selectSubtitle: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      textAlign: 'center',
    },
  });
