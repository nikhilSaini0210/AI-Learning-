import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { CircleIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Prosp {
  total: number;
  correct: number;
  incorrect: number;
  attempted: number;
  enterAnim: Animated.Value;
}

const PerformanceBar: FC<Prosp> = ({
  total,
  correct,
  incorrect,
  attempted,
  enterAnim,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const correctW = useRef(new Animated.Value(0)).current;
  const incorrectW = useRef(new Animated.Value(0)).current;
  const skipW = useRef(new Animated.Value(0)).current;

  const unattempted = total - attempted;
  const BAR_W = rs.wp(100) - rs.scale(44);

  useEffect(() => {
    const delay = 500;
    const dur = 700;
    Animated.parallel([
      Animated.timing(correctW, {
        toValue: (correct / total) * BAR_W,
        duration: dur,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(incorrectW, {
        toValue: (incorrect / total) * BAR_W,
        duration: dur,
        delay: delay + 100,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(skipW, {
        toValue: (unattempted / total) * BAR_W,
        duration: dur,
        delay: delay + 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [
    BAR_W,
    correct,
    correctW,
    incorrect,
    incorrectW,
    skipW,
    total,
    unattempted,
  ]);

  const segments = [
    {
      label: 'Correct',
      value: correct,
      color: Colors.success,
      widthAnim: correctW,
    },
    {
      label: 'Incorrect',
      value: incorrect,
      color: Colors.error,
      widthAnim: incorrectW,
    },
    {
      label: 'Skipped',
      value: unattempted,
      color: Colors.tabBorder,
      widthAnim: skipW,
    },
  ];

  const getRadius = (i: number) => ({
    borderTopLeftRadius: i === 0 ? rs.scale(6) : 0,
    borderBottomLeftRadius: i === 0 ? rs.scale(6) : 0,
    borderTopRightRadius: i === segments.length - 1 ? rs.scale(6) : 0,
    borderBottomRightRadius: i === segments.length - 1 ? rs.scale(6) : 0,
  });

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [
            {
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(16), 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.barTrack}>
        {segments.map((seg, i) => (
          <Animated.View
            key={i}
            style={[
              styles.barSegment,
              {
                width: seg.widthAnim,
                backgroundColor: seg.color,
                ...getRadius(i),
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.legend}>
        {segments.map((seg, i) => (
          <View key={i} style={styles.legendItem}>
            <CircleIcon s={rs.font(8)} c={seg.color} />
            <Text style={styles.legendLabel}>{seg.label}</Text>
            <Text style={[styles.legendValue, { color: seg.color }]}>
              {seg.value}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.totalNote}>out of {total} questions</Text>
    </Animated.View>
  );
};

export default PerformanceBar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: { marginBottom: rs.verticalScale(6) },
    barTrack: {
      flexDirection: 'row',
      height: rs.verticalScale(10),
      backgroundColor: Colors.barBg,
      borderRadius: rs.scale(6),
      overflow: 'hidden',
      marginBottom: rs.verticalScale(12),
    },
    barSegment: { height: '100%' },
    legend: { flexDirection: 'row', gap: rs.scale(16), flexWrap: 'wrap' },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(5),
    },
    legendLabel: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    legendValue: { fontSize: rs.font(12), fontFamily: Fonts.Bold },
    totalNote: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(6),
    },
  });
