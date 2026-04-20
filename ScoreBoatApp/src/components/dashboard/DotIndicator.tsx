import { Animated, Easing, StyleSheet, View } from 'react-native';
import React, { FC, useEffect, useRef } from 'react';
import { useTheme } from '../../hooks';
import { rs } from '../../utils';

interface Props {
  total: number;
  active: number;
}

const DotIndicator: FC<Props> = ({ total, active }) => {
  const { Colors } = useTheme();
  const anims = useRef(
    Array.from({ length: total }, () => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    anims.forEach((a, i) => {
      Animated.timing(a, {
        toValue: i === active ? 1 : 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    });
  }, [active, anims]);

  if (total <= 1) return null;

  return (
    <View style={styles.row}>
      {anims.map((a, i) => {
        const width = a.interpolate({
          inputRange: [0, 1],
          outputRange: [6, 18],
        });
        const bg = a.interpolate({
          inputRange: [0, 1],
          outputRange: [Colors.tabBorder, Colors.gold],
        });
        return (
          <Animated.View
            key={i}
            style={[styles.dot, { width, backgroundColor: bg }]}
          />
        );
      })}
    </View>
  );
};

export default DotIndicator;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: rs.scale(5),
    marginTop: rs.verticalScale(10),
  },
  dot: {
    height: rs.scale(6),
    borderRadius: rs.scale(3),
  },
});
