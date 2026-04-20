import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { universalStyles } from '../../styles';
import { rs, toTitleCase } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { Difficulty } from '../../api';
import { useTheme } from '../../hooks';

interface Props {
  subject?: string;
  difficulty: Difficulty;
  topic?: string;
  isFlash?: boolean;
}

const CardTopBandge: FC<Props> = ({ subject, topic, isFlash = false }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const subjectPillStyle = useMemo(
    () => [styles.subjectPill, isFlash ? styles.fcBg : styles.qBg],
    [styles.subjectPill, styles.fcBg, styles.qBg, isFlash],
  );

  const subjectTextStyle = useMemo(
    () => [styles.subjectText, isFlash ? styles.fcColor : styles.qColor],
    [styles.subjectText, styles.fcColor, styles.qColor, isFlash],
  );

  return (
    <View style={styles.metaRow}>
      {subject ? (
        <View style={subjectPillStyle}>
          <Text style={subjectTextStyle}>{subject}</Text>
        </View>
      ) : null}

      <View style={universalStyles.flex} />

      {topic ? (
        <Text style={styles.topic} numberOfLines={1}>
          {toTitleCase(topic)}
        </Text>
      ) : null}
    </View>
  );
};

export default CardTopBandge;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
      marginBottom: rs.verticalScale(16),
      flexWrap: 'wrap',
    },
    subjectPill: {
      borderRadius: rs.scale(8),
      borderWidth: 1,
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(4),
    },
    subjectText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
    },
    fcBg: {
      borderColor: Colors.flashCardBorder,
      backgroundColor: Colors.flashCardBg,
    },
    fcColor: {
      color: Colors.flashCard,
    },
    qBg: {
      borderColor: Colors.goldBorder,
      backgroundColor: Colors.goldBg,
    },
    qColor: {
      color: Colors.gold,
    },
    topic: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      flexShrink: 1,
    },
  });
