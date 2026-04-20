import { StyleSheet, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors } from '../../constants';
import { useTheme } from '../../hooks';

const Divider: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  return <View style={styles.sep} />;
};

export default Divider;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    sep: {
      height: rs.verticalScale(1),
      backgroundColor: Colors.tabBorder,
      marginLeft: rs.scale(16 + 36 + 12),
    },
  });
