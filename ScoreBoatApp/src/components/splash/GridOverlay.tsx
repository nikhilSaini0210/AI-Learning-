import { Animated, StyleSheet, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

const GridOverlay: FC<{ opacity: Animated.Value }> = ({ opacity }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { opacity }]}
      pointerEvents="none"
    >
      {Array.from({ length: 18 }, (_, i) => (
        <View
          key={i}
          style={[
            styles.horiLine,
            {
              top: (rs.screenHeight / 18) * i,
            },
          ]}
        />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <View
          key={i}
          style={[
            styles.verLine,
            {
              left: (rs.screenWidth / 10) * i,
            },
          ]}
        />
      ))}
    </Animated.View>
  );
};

export default GridOverlay;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    horiLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: Colors.splashBorder,
    },
    verLine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: StyleSheet.hairlineWidth,
      backgroundColor: Colors.splashBorder,
    },
  });
