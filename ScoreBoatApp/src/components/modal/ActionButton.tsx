import { Animated, StyleSheet, Text, TouchableOpacity } from 'react-native';
import React, { FC } from 'react';
import { usePressScale } from '../../hooks';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { Colors, Fonts } from '../../constants';

interface Props {
  label: string;
  accent: string;
  onPress: () => void;
}

const ActionButton: FC<Props> = ({ label, accent, onPress }) => {
  const { onIn, onOut, pressScale } = usePressScale();

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={onIn}
      onPressOut={onOut}
      activeOpacity={1}
    >
      <Animated.View style={{ transform: [{ scale: pressScale }] }}>
        <LinearGradient
          colors={[accent, accent + 'AA']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.btn,
            {
              shadowColor: accent,
            },
          ]}
        >
          <Text style={styles.label}>{label}</Text>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
};

export default ActionButton;

const styles = StyleSheet.create({
  btn: {
    height: rs.verticalScale(54),
    borderRadius: rs.moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.5,
    shadowRadius: rs.scale(14),
    shadowOffset: { width: 0, height: rs.verticalScale(4) },
  },
  label: {
    fontSize: rs.font(15),
    fontFamily: Fonts.Bold,
    color: Colors.bgDeep,
    letterSpacing: rs.scale(0.3),
  },
});
