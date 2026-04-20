import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

const ListFooter: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  return (
    <View style={styles.footerLoader}>
      <ActivityIndicator size="small" color={Colors.gold} />
      <Text style={styles.footerText}>Loading more…</Text>
    </View>
  );
};

export default ListFooter;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    footerLoader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.scale(8),
      paddingVertical: rs.verticalScale(16),
    },
    footerText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
  });
