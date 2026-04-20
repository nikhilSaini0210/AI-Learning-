import { StyleSheet, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { ARCH_SIZE } from './constants';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

const BarBackground: FC = () => {
  const { Colors } = useTheme();
  const bg = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <View style={bg.wrap} pointerEvents="none">
      <View style={bg.bar}>
        <LinearGradient
          colors={Colors.gradientGoldHighlight}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={bg.hairline}
        />
      </View>

      <View style={bg.archWrap}>
        <View style={bg.archCircle} />
      </View>
    </View>
  );
};

export default BarBackground;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      ...StyleSheet.absoluteFill,
      pointerEvents: 'none',
    },
    bar: {
      ...StyleSheet.absoluteFill,
      backgroundColor: Colors.bgCard,
      overflow: 'hidden',
    },
    hairline: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: rs.verticalScale(1.2),
    },
    archWrap: {
      position: 'absolute',
      top: -rs.verticalScale(22),
      left: 0,
      right: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    archCircle: {
      width: ARCH_SIZE,
      height: ARCH_SIZE,
      borderRadius: ARCH_SIZE / 2,
      backgroundColor: Colors.bgDeep,
      borderWidth: 1,
      borderColor: Colors.mainTabBorder,
    },
  });
