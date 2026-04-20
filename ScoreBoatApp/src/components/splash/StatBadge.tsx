import { Animated, StyleSheet, Text } from 'react-native';
import React, { FC, useMemo } from 'react';
import { Icon } from '../ui';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

const StatBadge: FC<{
  icon: string;
  label: string;
  opacity: Animated.Value;
  translateY: Animated.Value;
}> = ({ icon, label, opacity, translateY }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const transform = useMemo(() => [{ translateY }], []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View style={[styles.statBadge, { opacity, transform }]}>
      <Icon
        iconFamily="MaterialCommunityIcons"
        name={icon}
        size={16}
        color={Colors.emerald}
      />
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
};

export default StatBadge;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    statBadge: {
      alignItems: 'center',
      gap: 4,
    },
    statLabel: {
      fontSize: 8,
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      letterSpacing: 2,
    },
  });
