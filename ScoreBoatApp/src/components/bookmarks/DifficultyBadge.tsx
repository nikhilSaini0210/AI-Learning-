import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import { Difficulty } from '../../api';
import { CircleIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';
import { getDifficultyConfig } from '../../screens/bookmarks';

const DifficultyBadge: FC<{ difficulty: Difficulty }> = ({ difficulty }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(), []);
  const DIFFICULTY_CONFIG = getDifficultyConfig(Colors);
  const cfg = DIFFICULTY_CONFIG[difficulty] ?? DIFFICULTY_CONFIG.easy;
  return (
    <View style={[styles.wrap, { backgroundColor: cfg.bg }]}>
      <CircleIcon s={rs.font(5)} c={cfg.color} />
      <Text style={[styles.text, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
};

const getStyles = () =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(4),
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(3),
      borderRadius: rs.scale(20),
    },
    text: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.SemiBold,
    },
  });

export default DifficultyBadge;
