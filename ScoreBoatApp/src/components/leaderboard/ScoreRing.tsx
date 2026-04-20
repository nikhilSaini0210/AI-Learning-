import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { CIRCUMFERENCE, RADIUS, RING_SIZE, STROKE } from './contsants';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../hooks';

interface Props {
  percentage: number;
  color: string;
  enterAnim: Animated.Value;
}

const ScoreRing: FC<Props> = ({ percentage, color, enterAnim }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const arcProgress = useRef(new Animated.Value(0)).current;
  const textFade = useRef(new Animated.Value(0)).current;

  const targetOffset = CIRCUMFERENCE * (1 - percentage / 100);

  useEffect(() => {
    Animated.timing(arcProgress, {
      toValue: targetOffset,
      duration: 1000,
      delay: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();

    Animated.timing(textFade, {
      toValue: 1,
      duration: 400,
      delay: 700,
      useNativeDriver: true,
    }).start();
  }, [arcProgress, textFade, targetOffset]);

  const cx = RING_SIZE / 2;
  const cy = RING_SIZE / 2;

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [
            {
              scale: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.85, 1],
              }),
            },
          ],
        },
      ]}
    >
      <Svg width={RING_SIZE} height={RING_SIZE} style={styles.svg}>
        <Circle
          cx={cx}
          cy={cy}
          r={RADIUS}
          stroke={Colors.barBg}
          strokeWidth={STROKE}
          fill="none"
        />

        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={RADIUS}
          stroke={color}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={arcProgress}
          strokeLinecap="round"
          rotation={-90}
          origin={`${cx}, ${cy}`}
        />
      </Svg>

      <View style={styles.center} pointerEvents="none">
        <Animated.View style={{ opacity: textFade }}>
          <Text style={[styles.pctText, { color }]}>{percentage}%</Text>
          <Text style={styles.pctLabel}>Score</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default ScoreRing;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      width: RING_SIZE,
      height: RING_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    svg: {
      position: 'absolute',
    },
    center: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    pctText: {
      fontSize: rs.font(26),
      fontFamily: Fonts.Bold,
      lineHeight: rs.font(30),
      textAlign: 'center',
    },
    pctLabel: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      textAlign: 'center',
      marginTop: rs.verticalScale(2),
    },
  });
