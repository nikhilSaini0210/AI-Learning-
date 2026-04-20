import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, ReactNode, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

export interface Stats {
  label: string;
  value: string | number;
  icon: ReactNode;
  color: string;
}

interface Props {
  stats: Stats[];
}

const TRANSLATE_Y_OUTPUT = [rs.verticalScale(12), 0];

const StatsStrip: FC<Props> = ({ stats }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const statsAnim = useRef(new Animated.Value(0)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    animRef.current = Animated.timing(statsAnim, {
      toValue: 1,
      duration: 340,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animRef.current.start();

    return () => {
      animRef.current?.stop();
    };
  }, [statsAnim]);

  const translateY = statsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: TRANSLATE_Y_OUTPUT,
  });

  if (!stats.length) return null;

  return (
    <Animated.View
      style={[styles.wrap, { opacity: statsAnim, transform: [{ translateY }] }]}
    >
      {stats.map((stat, i) => (
        <React.Fragment key={`${stat.label}_${i}`}>
          <View style={styles.stat}>
            {stat.icon}
            <Text style={styles.statValue} numberOfLines={1}>
              {stat.value ?? '—'}
            </Text>
            <Text style={styles.statLabel} numberOfLines={1}>
              {stat.label}
            </Text>
          </View>
          {i < stats.length - 1 && <View style={styles.divider} />}
        </React.Fragment>
      ))}
    </Animated.View>
  );
};

export default StatsStrip;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      backgroundColor: Colors.bgCard,
      borderRadius: rs.moderateScale(16),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      marginBottom: rs.verticalScale(16),
      overflow: 'hidden',
    },
    stat: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: rs.verticalScale(12),
    },
    divider: {
      width: 1,
      backgroundColor: Colors.tabBorder,
      marginVertical: rs.verticalScale(10),
    },
    statValue: {
      fontSize: rs.font(18),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
    statLabel: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(2),
    },
  });
