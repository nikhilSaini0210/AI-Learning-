import { Animated, StyleSheet } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../../utils';
import { useTheme } from '../../../hooks';
import { AppColors } from '../../../constants';

const BlinkCursor: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => {
      anim.stop();
      opacity.setValue(1);
    };
  }, [opacity]);

  return <Animated.View style={[styles.cursor, { opacity }]} />;
};

export default BlinkCursor;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    cursor: {
      width: rs.scale(2),
      height: rs.verticalScale(22),
      backgroundColor: Colors.gold,
      borderRadius: rs.scale(1),
    },
  });
