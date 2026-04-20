import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  label: string;
  correct: number;
  total: number;
  color: string;
  delay: number;
}

const DiffBar: FC<Props> = ({ label, correct, total, color, delay }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  useEffect(() => {
    const animated = Animated.timing(anim, {
      toValue: total > 0 ? correct / total : 0,
      duration: 700,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animated.start();

    return () => animated.stop();
  }, [anim, correct, total, delay]);

  const width = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });
  if (total === 0) return null;

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, { width, backgroundColor: color }]}
        />
      </View>
      <Text style={[styles.count, { color }]}>
        {correct}/{total}
      </Text>
    </View>
  );
};

export default DiffBar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(10),
      marginBottom: rs.verticalScale(10),
    },
    label: {
      fontSize: rs.font(12),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
      width: rs.scale(52),
    },
    track: {
      flex: 1,
      height: rs.verticalScale(8),
      backgroundColor: Colors.tabBorder,
      borderRadius: rs.scale(4),
      overflow: 'hidden',
    },
    fill: { height: '100%', borderRadius: rs.scale(4) },
    count: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      width: rs.scale(36),
      textAlign: 'right',
    },
  });
