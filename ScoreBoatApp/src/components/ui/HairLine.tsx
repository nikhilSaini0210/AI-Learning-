import { StyleSheet, View, ViewStyle } from 'react-native';
import React, { FC } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

interface Props {
  gradientColors?: string[];
  style?: ViewStyle | ViewStyle[];
  hairLineStyle?: ViewStyle | ViewStyle[];
}

const HairLine: FC<Props> = ({ gradientColors, style, hairLineStyle }) => {
  const { Colors } = useTheme();

  return (
    <View style={style}>
      <LinearGradient
        colors={gradientColors ?? Colors.gradientGoldHighlight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.hairline, hairLineStyle]}
      />
    </View>
  );
};

export default HairLine;

const styles = StyleSheet.create({
  hairline: {
    height: rs.verticalScale(1),
    marginBottom: rs.verticalScale(18),
  },
});
