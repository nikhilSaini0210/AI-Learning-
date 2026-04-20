import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import React, { FC, useCallback, useEffect, useMemo, useRef } from 'react';
import { goBack, rs } from '../../utils';
import RingIcon from '../ui/RingIcon';
import { AppColors, Fonts } from '../../constants';
import { Icon } from '../ui';
import { useTheme } from '../../hooks';

interface Props {
  flowLabel: string;
  maskedEmail?: string;
  iconName: string;
  subtitle: string;
}

const AuthHeader: FC<Props> = ({
  flowLabel,
  maskedEmail,
  iconName,
  subtitle,
}) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-rs.verticalScale(20))).current;
  const mountAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    mountAnimRef.current = Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(headerSlide, {
        toValue: 0,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    mountAnimRef.current.start();

    return () => {
      mountAnimRef.current?.stop();
    };
  }, [headerAnim, headerSlide]);

  const animStyle = useMemo(
    () => ({
      opacity: headerAnim,
      transform: [{ translateY: headerSlide }],
    }),
    [headerAnim, headerSlide],
  );

  const handleBack = useCallback(() => goBack(), []);

  return (
    <>
      <Animated.View style={animStyle}>
        <TouchableOpacity
          style={s.backBtn}
          onPress={handleBack}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Icon
            name="arrow-back-outline"
            iconFamily="Ionicons"
            color={Colors.gold}
            size={rs.font(14)}
            styles={s.backArrow}
          />
          <Text style={s.backText}>Back</Text>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View style={[s.header, animStyle]}>
        <RingIcon iconName={iconName} />
        <Text style={s.title}>{flowLabel}</Text>
        <Text style={s.subtitle}>
          {subtitle}
          {maskedEmail ? <Text style={s.emailText}>{maskedEmail}</Text> : null}
        </Text>
      </Animated.View>
    </>
  );
};

export default AuthHeader;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    backBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      marginBottom: rs.verticalScale(24),
      alignSelf: 'flex-start',
      padding: rs.scale(4),
    },
    backArrow: {
      marginBottom: rs.moderateScale(2.3),
    },
    backText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Medium,
      color: Colors.gold,
    },
    header: {
      alignItems: 'center',
      marginBottom: rs.verticalScale(28),
    },

    title: {
      fontSize: rs.font(26),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(10),
      textAlign: 'center',
      textShadowColor: 'rgba(201,168,76,0.2)',
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: rs.scale(10),
    },
    subtitle: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      textAlign: 'center',
      lineHeight: rs.font(22),
    },
    emailText: {
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },
  });
