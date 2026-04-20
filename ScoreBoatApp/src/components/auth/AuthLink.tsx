import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  title: string;
  btnTitle: string;
  onPress: () => void;
}

const AuthLink: FC<Props> = ({ title, btnTitle, onPress }) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  return (
    <View style={s.registerRow}>
      <Text style={s.registerText}>{title}</Text>
      <TouchableOpacity onPress={onPress} activeOpacity={0.75}>
        <Text style={s.registerLink}>{btnTitle}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AuthLink;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    registerRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: rs.verticalScale(16),
    },
    registerText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    registerLink: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },
  });
