import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  title: string;
  subtitle: string;
}

const AuthWelcome: FC<Props> = ({ title, subtitle }) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <View style={s.cardHead}>
      <Text style={s.cardTitle}>{title}</Text>
      <Text style={s.cardSub}>{subtitle}</Text>
    </View>
  );
};

export default AuthWelcome;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    cardHead: {
      marginBottom: rs.verticalScale(22),
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardTitle: {
      fontSize: rs.font(24),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(4),
    },
    cardSub: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
  });
