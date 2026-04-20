import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { FC, useCallback, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { CheckIcon, CloseIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

interface Props {
  options: string[];
  selected?: number | null;
  revealed?: boolean;
  correctIdx?: number;
  onPress: (idx: number) => void;
}

const Option: FC<Props> = ({
  options,
  selected = null,
  revealed = false,
  correctIdx = -1,
  onPress,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const handlePress = useCallback(
    (idx: number) => {
      if (revealed) return;
      onPress(idx);
    },
    [revealed, onPress],
  );

  if (!options?.length) return null;

  return (
    <View style={styles.optionsSection}>
      <Text style={styles.sectionLabel}>Choose your answer</Text>
      <View style={styles.optionsList}>
        {options.map((opt, i) => {
          const isSelected = selected === i;
          const isCorrect = revealed && i === correctIdx;
          const isWrong = revealed && isSelected && i !== correctIdx;
          const label = OPTION_LABELS[i] ?? String.fromCharCode(65 + i);

          return (
            <TouchableOpacity
              key={i}
              onPress={() => handlePress(i)}
              activeOpacity={revealed ? 1 : 0.75}
              disabled={revealed}
              style={[
                styles.option,
                isSelected && !revealed && styles.optionSelected,
                isCorrect && styles.optionCorrect,
                isWrong && styles.optionWrong,
              ]}
            >
              <View
                style={[
                  styles.optionBubble,
                  isSelected && !revealed && styles.optionBubbleSelected,
                  isCorrect && styles.optionBubbleCorrect,
                  isWrong && styles.optionBubbleWrong,
                ]}
              >
                <Text
                  style={[
                    styles.optionBubbleText,
                    isSelected && !revealed && styles.revealedColor,
                    isCorrect && { color: Colors.success },
                    isWrong && { color: Colors.error },
                  ]}
                >
                  {label}
                </Text>
              </View>
              <Text
                style={[
                  styles.optionText,
                  isCorrect && { color: Colors.success },
                  isWrong && { color: Colors.error },
                ]}
                numberOfLines={3}
                ellipsizeMode="tail"
              >
                {opt ?? ''}
              </Text>
              {isCorrect && <CheckIcon c={Colors.success} s={rs.font(16)} />}
              {isWrong && <CloseIcon c={Colors.error} s={rs.font(16)} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default Option;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    optionsSection: { marginBottom: rs.verticalScale(16) },
    sectionLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
      marginBottom: rs.verticalScale(10),
    },
    optionsList: { gap: rs.verticalScale(8) },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(12),
      backgroundColor: Colors.simmerBg,
      borderRadius: rs.moderateScale(14),
      borderWidth: 1.5,
      borderColor: Colors.tabBorder,
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(12),
    },
    optionSelected: {
      borderColor: Colors.info,
      backgroundColor: Colors.infoBgF,
    },
    optionCorrect: {
      borderColor: Colors.success,
      backgroundColor: Colors.successBgF,
    },
    optionWrong: {
      borderColor: Colors.error,
      backgroundColor: Colors.errorBgF,
    },
    optionBubble: {
      width: rs.scale(30),
      height: rs.scale(30),
      borderRadius: rs.scale(15),
      backgroundColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    optionBubbleSelected: { backgroundColor: Colors.frontBorder },
    optionBubbleCorrect: { backgroundColor: Colors.verPillBorder },
    optionBubbleWrong: { backgroundColor: Colors.destructiveBorder },
    optionBubbleText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      color: Colors.textMuted,
    },
    revealedColor: { color: Colors.flashCard },
    optionText: {
      flex: 1,
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
  });
