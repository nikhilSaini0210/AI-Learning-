import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  question: string;
}

const Question: FC<Props> = ({ question }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <View style={styles.questionCard}>
      <LinearGradient
        colors={Colors.gradientGoldHighlight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.questionTopLine}
      />
      <View style={styles.questionBody}>
        <Text style={styles.questionLabel}>Question</Text>
        <Text style={styles.questionText}>{question}</Text>
      </View>
    </View>
  );
};

export default Question;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    questionCard: {
      borderRadius: rs.moderateScale(18),
      overflow: 'hidden',
      backgroundColor: Colors.goldBg,
      borderWidth: 1,
      borderColor: Colors.goldBorder,
      marginBottom: rs.verticalScale(20),
      shadowColor: Colors.gold,
      shadowOpacity: 0.08,
      shadowRadius: rs.scale(10),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
    },
    questionTopLine: {
      height: rs.verticalScale(2),
    },
    questionBody: {
      padding: rs.scale(18),
    },
    questionLabel: {
      fontSize: rs.font(11),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
      letterSpacing: rs.scale(0.4),
      marginBottom: rs.verticalScale(10),
    },
    questionText: {
      fontSize: rs.font(16),
      fontFamily: Fonts.Medium,
      color: Colors.textPrimary,
      lineHeight: rs.font(24),
    },
  });
