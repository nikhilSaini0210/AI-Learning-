import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

const KeywordPills: FC<{ keywords: string[] }> = ({ keywords }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <View style={styles.row}>
      {keywords.slice(0, 3).map((kw, i) => (
        <View key={i} style={styles.pill}>
          <Text style={styles.text}>{kw}</Text>
        </View>
      ))}
    </View>
  );
};

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: rs.scale(5),
      marginTop: rs.verticalScale(8),
    },
    pill: {
      backgroundColor: Colors.pillBg,
      borderRadius: rs.scale(6),
      borderWidth: 1,
      borderColor: Colors.pillBorder,
      paddingHorizontal: rs.scale(7),
      paddingVertical: rs.verticalScale(2),
    },
    text: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
  });

export default KeywordPills;
