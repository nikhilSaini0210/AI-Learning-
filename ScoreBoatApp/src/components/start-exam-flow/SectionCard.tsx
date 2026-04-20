import { StyleSheet, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { AppColors } from '../../constants';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

const SectionCard: FC<{ children: React.ReactNode; style?: object }> = ({
  children,
  style,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  return <View style={[styles.wrap, style]}>{children}</View>;
};

export default SectionCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(18),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      marginBottom: rs.verticalScale(14),
      padding: rs.scale(18),
      shadowColor: '#000',
      shadowOpacity: 0.12,
      shadowRadius: rs.scale(10),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
      elevation: 4,
    },
  });
