import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { HairLine } from '../ui';
import { usePressScale, useTheme } from '../../hooks';
import {
  ArrowRightThin,
  FlashCardIcon,
  RocketIcon,
} from '../../assets/icons';

interface Props {
  icon: string;
  title: string;
  subtitle: string;
  badge?: string;
  colors: string[];
  accentColor: string;
  delay: number;
  onPress: () => void;
}

const ModeCard: FC<Props> = ({
  icon,
  title,
  subtitle,
  badge,
  colors,
  accentColor,
  delay,
  onPress,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { onIn, onOut, pressScale } = usePressScale();
  const localAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.timing(localAnim, {
      toValue: 1,
      duration: 380,
      delay,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    });

    animated.start();

    return () => animated.stop();
  }, [delay, localAnim]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: localAnim,
          transform: [
            {
              scale: localAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.82, 1],
              }),
            },
            { scale: pressScale },
          ],
        },
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
      >
        <LinearGradient
          colors={colors}
          style={styles.card}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <HairLine
            style={styles.topLine}
            gradientColors={['transparent', accentColor, 'transparent']}
          />

          {badge && (
            <View
              style={[
                styles.badge,
                {
                  borderColor: accentColor + '55',
                  backgroundColor: accentColor + '18',
                },
              ]}
            >
              <Text style={[styles.badgeText, { color: accentColor }]}>
                {badge}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: accentColor + '20',
                borderColor: accentColor + '35',
              },
            ]}
          >
            {icon === 'start_exam' ? (
              <RocketIcon s={rs.font(28)} />
            ) : (
              <FlashCardIcon c={accentColor} s={rs.font(28)} />
            )}
          </View>

          <Text style={[styles.title, { color: accentColor }]}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          <View style={[styles.cta, { borderColor: accentColor + '44' }]}>
            <Text style={[styles.ctaText, { color: accentColor }]}>
              Get Started
            </Text>
            <ArrowRightThin s={rs.font(12)} c={accentColor} />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default ModeCard;

const getStyles = (Colors: any) =>  StyleSheet.create({
  wrap: { flex: 1 },
  card: {
    borderRadius: rs.moderateScale(22),
    borderWidth: 1,
    borderColor: Colors.tabBorder,
    padding: rs.scale(18),
    paddingTop: 0,
    minHeight: rs.verticalScale(220),
    shadowColor: Colors.shadowDark,
    shadowOpacity: 0.2,
    shadowRadius: rs.scale(14),
    shadowOffset: { width: 0, height: rs.verticalScale(4) },
    elevation: 6,
    overflow: 'hidden',
  },
  topLine: {
    height: rs.verticalScale(2),
    marginBottom: rs.verticalScale(14),
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: rs.scale(8),
    paddingVertical: rs.verticalScale(3),
    borderRadius: rs.scale(8),
    borderWidth: 1,
    marginBottom: rs.verticalScale(14),
  },
  badgeText: {
    fontSize: rs.font(9.5),
    fontFamily: Fonts.Bold,
    letterSpacing: rs.scale(0.4),
  },
  iconCircle: {
    width: rs.scale(60),
    height: rs.scale(60),
    borderRadius: rs.scale(20),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: rs.verticalScale(14),
  },
  title: {
    fontSize: rs.font(20),
    fontFamily: Fonts.Bold,
    marginBottom: rs.verticalScale(6),
  },
  subtitle: {
    fontSize: rs.font(12),
    fontFamily: Fonts.Regular,
    color: Colors.textSecondary,
    lineHeight: rs.font(18),
    marginBottom: rs.verticalScale(16),
  },
  cta: {
    paddingHorizontal: rs.scale(12),
    paddingVertical: rs.verticalScale(7),
    borderRadius: rs.scale(10),
    borderWidth: 1,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs.scale(3),
  },
  ctaText: { fontSize: rs.font(12), fontFamily: Fonts.SemiBold },
});
