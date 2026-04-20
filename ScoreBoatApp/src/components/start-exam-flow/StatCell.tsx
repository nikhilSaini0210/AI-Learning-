import { Animated, Easing, StyleSheet, Text } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  value: number;
  label: string;
  color: string;
  delay: number;
}

const StatCell: FC<Props> = ({ value, label, color, delay }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  useEffect(() => {
    const animated = Animated.timing(anim, {
      toValue: 1,
      duration: 340,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animated.start();

    return () => animated.stop();
  }, [anim, delay]);

  return (
    <Animated.View
      style={[
        styles.cell,
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(16), 0],
              }),
            },
          ],
        },
      ]}
    >
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </Animated.View>
  );
};

export default StatCell;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    cell: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: rs.verticalScale(14),
    },
    value: {
      fontSize: rs.font(26),
      fontFamily: Fonts.Bold,
      marginBottom: rs.verticalScale(3),
    },
    label: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
  });
