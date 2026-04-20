import { StyleSheet, Text, ViewStyle } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { Crown, FlaskIcon, GiftIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';
import { PlanType } from '../../api';

interface PlanBadgeProps {
  plan?: string;
  style?: ViewStyle;
  size?: 'sm' | 'md' | 'lg';
}

type PlanConfig = {
  colors: string[];
  label: PlanType;
};

const SIZE_CONFIG = {
  sm: {
    fontSize: rs.font(9),
    iconSize: rs.font(8),
    padH: rs.scale(7),
    padV: rs.verticalScale(3),
  },
  md: {
    fontSize: rs.font(11),
    iconSize: rs.font(9),
    padH: rs.scale(10),
    padV: rs.verticalScale(4),
  },
  lg: {
    fontSize: rs.font(13),
    iconSize: rs.font(11),
    padH: rs.scale(14),
    padV: rs.verticalScale(6),
  },
} as const;

const VALID_PLANS = new Set<PlanType>(['FREE', 'TRY', 'PRO']);

const getPlanConfig = (Colors: AppColors): Record<PlanType, PlanConfig> => ({
  FREE: { colors: Colors.freeGradient, label: 'FREE' },
  TRY: { colors: Colors.tryGradient, label: 'TRY' },
  PRO: { colors: Colors.proGradient, label: 'PRO' },
});

const PlanBadge: FC<PlanBadgeProps> = ({ plan, style, size = 'md' }) => {
  const { Colors } = useTheme();
  const PLAN_CONFIG = useMemo(() => getPlanConfig(Colors), [Colors]);

  const safePlan: PlanType = useMemo(() => {
    const upper = plan?.toUpperCase() as PlanType;
    return VALID_PLANS.has(upper) ? upper : 'FREE';
  }, [plan]);

  const cfg = PLAN_CONFIG[safePlan];
  const { fontSize, iconSize, padH, padV } = SIZE_CONFIG[size];

  const icon =
    safePlan === 'PRO' ? (
      <Crown s={iconSize} />
    ) : safePlan === 'TRY' ? (
      <FlaskIcon s={iconSize} c={Colors.white} />
    ) : (
      <GiftIcon s={iconSize} c={Colors.freeText} />
    );

  return (
    <LinearGradient
      colors={cfg.colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.gradient,
        {
          paddingHorizontal: padH,
          paddingVertical: padV,
          borderRadius: rs.scale(20),
        },
        style,
      ]}
    >
      {icon}
      <Text
        style={[
          styles.label,
          {
            fontSize,
            color: safePlan !== 'FREE' ? Colors.white : Colors.freeText,
          },
        ]}
        numberOfLines={1}
      >
        {cfg.label}
      </Text>
    </LinearGradient>
  );
};

export default PlanBadge;

const styles = StyleSheet.create({
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs.scale(4),
  },
  label: {
    fontFamily: Fonts.Bold,
    letterSpacing: rs.scale(0.8),
    marginTop: rs.verticalScale(1.5),
  },
});
