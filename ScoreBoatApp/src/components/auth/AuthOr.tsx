import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

const AuthOr: FC = () => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  return (
    <View style={s.dividerRow}>
      <LinearGradient
        colors={Colors.gradientDivider}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={s.dividerLine}
      />
      <Text style={s.dividerLabel}>OR</Text>
      <LinearGradient
        colors={Colors.gradientDivider}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={s.dividerLine}
      />
    </View>
  );
};

export default AuthOr;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(10),
      marginTop: rs.verticalScale(22),
      marginBottom: rs.verticalScale(4),
    },
    dividerLine: {
      flex: 1,
      height: rs.verticalScale(1),
    },
    dividerLabel: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      letterSpacing: rs.scale(2),
    },
  });
