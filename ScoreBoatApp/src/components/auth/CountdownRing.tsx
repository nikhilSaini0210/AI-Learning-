import { View, Text, StyleSheet } from 'react-native';
import React, { FC, useMemo } from 'react';
import { Fonts } from '../../constants';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

interface CountdownRingProps {
  seconds: number;
  total: number;
}

const CountdownRing: FC<CountdownRingProps> = ({ seconds, total }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(), []);
  const progress = seconds / total;
  const color = seconds <= 5 ? Colors.error : Colors.gold;

  return (
    <View style={styles.container}>
      <View style={[styles.track, { borderColor: Colors.tabBorder }]} />
      <View
        style={[
          styles.fill,
          {
            borderColor: color,
            opacity: 0.2 + progress * 0.8,
            transform: [{ scale: 0.85 + progress * 0.15 }],
          },
        ]}
      />
      <View style={styles.inner}>
        <Text style={[styles.text, { color }]}>{seconds}</Text>
      </View>
    </View>
  );
};

export default CountdownRing;

const getStyles = () =>
  StyleSheet.create({
    container: {
      width: rs.scale(28),
      height: rs.scale(28),
      alignItems: 'center',
      justifyContent: 'center',
    },
    track: {
      position: 'absolute',
      width: rs.scale(26),
      height: rs.scale(26),
      borderRadius: rs.scale(13),
      borderWidth: 2,
    },
    fill: {
      position: 'absolute',
      width: rs.scale(26),
      height: rs.scale(26),
      borderRadius: rs.scale(13),
      borderWidth: 2,
    },
    inner: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: {
      fontSize: rs.font(9),
      fontFamily: Fonts.Bold,
      lineHeight: rs.font(11),
    },
  });
