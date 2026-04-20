import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface UsageBarProps {
  used: number | undefined;
  total: number | undefined;
  label?: string;
  showCount?: boolean;
  delay?: number;
  style?: ViewStyle;
  color?: string;
  height?: number;
}

const getBarColor = (
  pct: number,
  colors: AppColors,
  override?: string,
): string => {
  if (override) return override;
  if (pct >= 0.85) return colors.error;
  if (pct >= 0.6) return colors.gold;
  return colors.success;
};

const UsageBar: FC<UsageBarProps> = ({
  used,
  total,
  label,
  showCount = true,
  delay = 0,
  style,
  color,
  height = rs.verticalScale(6),
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const pct = total && used && total > 0 ? Math.min(used / total, 1) : 0;
  const barColor = getBarColor(pct, Colors, color);
  const fillAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fillAnim, {
      toValue: pct,
      duration: 900,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [pct, delay, fillAnim]);

  return (
    <View style={[styles.wrap, style]}>
      {(label || showCount) && (
        <View style={styles.labelRow}>
          {label && <Text style={styles.label}>{label}</Text>}
          {showCount && (
            <Text style={[styles.count, { color: barColor }]}>
              {used} / {total}
            </Text>
          )}
        </View>
      )}

      <View style={[styles.track, { height }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              height,
              backgroundColor: barColor,
              width: fillAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
              shadowColor: barColor,
            },
          ]}
        />
      </View>
    </View>
  );
};

export default UsageBar;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    wrap: { width: '100%' },
    labelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: rs.verticalScale(5),
    },
    label: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Medium,
      color: Colors.textSecondary,
    },
    count: {
      fontSize: rs.font(11),
      fontFamily: Fonts.SemiBold,
    },
    track: {
      width: '100%',
      backgroundColor: Colors.tabBorder,
      borderRadius: rs.scale(99),
      overflow: 'hidden',
    },
    fill: {
      borderRadius: rs.scale(99),
      shadowOpacity: 0.5,
      shadowRadius: rs.scale(4),
      shadowOffset: { width: 0, height: 0 },
    },
  });
