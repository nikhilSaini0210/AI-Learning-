import { Animated, StyleSheet, Text, TouchableOpacity } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { usePressScale, useTheme } from '../../hooks';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
  questions: number;
  accent: string;
  onPress: () => void;
  enterAnim: Animated.Value;
}

const StartExamButton: FC<Props> = ({
  questions,
  accent,
  onPress,
  enterAnim,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { onIn, onOut, pressScale } = usePressScale();

  return (
    <Animated.View
      style={[
        {
          opacity: enterAnim,
          transform: [
            {
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(20), 0],
              }),
            },
            { scale: pressScale },
          ],
        },
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
      >
        <LinearGradient
          colors={
            accent === Colors.gold
              ? Colors.gradientMainActive
              : [accent, accent + 'CC']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.btn,
            {
              shadowColor: accent,
            },
          ]}
        >
          <Text style={styles.label}>Start Now ({questions} questions)</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default StartExamButton;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    btn: {
      height: rs.verticalScale(56),
      borderRadius: rs.moderateScale(16),
      alignItems: 'center',
      justifyContent: 'center',
      shadowOpacity: 0.45,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 8,
    },
    label: {
      fontSize: rs.font(16),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
      letterSpacing: rs.scale(0.2),
    },
  });
