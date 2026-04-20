import { FC, useEffect, useRef, useMemo } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

const DotRow: FC<{ total: number; active: number; accent: string }> = ({
  total,
  active,
  accent,
}) => {
  const { Colors } = useTheme();

  const anims = useRef<Animated.Value[]>([]);

  if (anims.current.length !== total) {
    anims.current = Array.from(
      { length: total },
      (_, i) => new Animated.Value(i === active ? 1 : 0),
    );
  }

  const prevActive = useRef(active);

  useEffect(() => {
    const prev = prevActive.current;

    if (prev !== active) {
      if (anims.current[prev]) {
        Animated.timing(anims.current[prev], {
          toValue: 0,
          duration: 200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }).start();
      }

      if (anims.current[active]) {
        Animated.timing(anims.current[active], {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }).start();
      }

      prevActive.current = active;
    }
  }, [active]);

  const dots = useMemo(() => {
    return anims.current.map((a, i) => {
      const width = a.interpolate({
        inputRange: [0, 1],
        outputRange: [7, 22],
      });

      const backgroundColor = a.interpolate({
        inputRange: [0, 1],
        outputRange: [Colors.tabBorder, accent],
      });

      const scale = a.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.1],
      });

      return (
        <Animated.View
          key={i}
          style={[
            styles.dot,
            {
              width,
              backgroundColor,
              transform: [{ scale }],
            },
          ]}
        />
      );
    });
  }, [Colors.tabBorder, accent]);

  return <View style={styles.row}>{dots}</View>;
};

export default DotRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: rs.scale(7),
  },
  dot: {
    height: rs.scale(7),
    borderRadius: rs.scale(4),
  },
});
