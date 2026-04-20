import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  done: number;
  total: number;
  style?: ViewStyle | ViewStyle[];
  isType?: 'Flash' | 'Exam' | 'Mock';
}

const ProgressBar: FC<Props> = ({ done, total, style, isType = 'Flash' }) => {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  useEffect(() => {
    const animated = Animated.timing(progressAnim, {
      toValue: total > 0 ? done / total : 0,
      duration: 400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animated.start();

    return () => animated.stop();
  }, [done, total, progressAnim]);

  const widthPct = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const bg =
    isType === 'Exam'
      ? Colors.exam
      : isType === 'Mock'
      ? Colors.mock
      : Colors.flashCard;

  return (
    <View style={[styles.wrap, style]}>
      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, { width: widthPct, backgroundColor: bg }]}
        />
      </View>
      {isType === 'Flash' && (
        <Text style={styles.label}>
          {done}/{total}
        </Text>
      )}
    </View>
  );
};

export default ProgressBar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(10),
      paddingHorizontal: rs.wp(5),
      marginVertical: rs.verticalScale(14),
    },
    track: {
      flex: 1,
      height: rs.verticalScale(4),
      backgroundColor: Colors.tabBorder,
      borderRadius: rs.scale(2),
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      borderRadius: rs.scale(2),
    },
    label: {
      fontSize: rs.font(12),
      fontFamily: Fonts.SemiBold,
      color: Colors.textMuted,
      minWidth: rs.scale(34),
      textAlign: 'right',
    },
  });
