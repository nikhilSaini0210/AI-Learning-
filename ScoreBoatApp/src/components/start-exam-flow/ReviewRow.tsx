import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import { Question, useTheme } from '../../hooks';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import { universalStyles } from '../../styles';
import { CheckIcon, CircleIcon, CloseIcon } from '../../assets/icons';

interface Props {
  index: number;
  q: Question;
  selected: number | null;
  delay: number;
}

const ReviewRow: FC<Props> = ({ index, q, selected, delay }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const [expanded, setExpanded] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const expandAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.timing(anim, {
      toValue: 1,
      duration: 280,
      delay: Math.min(delay, 600),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animated.start();

    return () => animated.stop();
  }, [anim, delay]);

  useEffect(() => {
    const animated = Animated.timing(expandAnim, {
      toValue: expanded ? 1 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animated.start();

    return () => animated.stop();
  }, [expanded, expandAnim]);

  const isCorrect = selected === q.correctAnswer;
  const isSkipped = selected === null;
  const statusColor = isSkipped
    ? Colors.textMuted
    : isCorrect
    ? Colors.success
    : Colors.error;

  const getStatusIcon = () => {
    if (isSkipped)
      return (
        <View
          style={[
            styles.dash,
            {
              backgroundColor: statusColor,
            },
          ]}
        />
      );
    if (isCorrect) return <CheckIcon c={statusColor} s={rs.font(14)} />;
    return <CloseIcon c={statusColor} s={rs.font(14)} />;
  };

  const getOtpIcon = (
    isCorrectOpt: boolean,
    isUserChoice: boolean,
    optColor: string,
  ) => {
    if (isCorrectOpt) return <CheckIcon c={optColor} s={rs.font(13)} />;
    if (isUserChoice && !isCorrectOpt)
      return <CloseIcon c={optColor} s={rs.font(13)} />;
    return (
      <View style={styles.optIcon}>
        <CircleIcon c={optColor} s={rs.font(4)} />
      </View>
    );
  };

  const expandHeight = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, rs.screenHeight],
  });

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(14), 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        onPress={() => setExpanded(e => !e)}
        activeOpacity={0.8}
        style={styles.row}
      >
        <View
          style={[
            styles.badge,
            {
              backgroundColor: statusColor + '20',
              borderColor: statusColor + '55',
            },
          ]}
        >
          {getStatusIcon()}
        </View>

        <View style={styles.middle}>
          <Text style={styles.qNum}>Q{index + 1}</Text>
          <Text
            style={styles.qPreview}
            numberOfLines={expanded ? undefined : 1}
          >
            {q.question}
          </Text>
        </View>

        {/* <View
          style={[
            styles.diffPill,
            { backgroundColor: DIFFICULTY_CFG[q.difficulty]?.color + '18' },
          ]}
        >
          <Text
            style={[
              styles.diffText,
              { color: DIFFICULTY_CFG[q.difficulty]?.color },
            ]}
          >
            {DIFFICULTY_CFG[q.difficulty]?.label}
          </Text>
        </View> */}

        <Text style={[styles.chevron, expanded && styles.chevronOpen]}>›</Text>
      </TouchableOpacity>

      <Animated.View
        style={[{ maxHeight: expandHeight }, universalStyles.overFlow]}
      >
        <View style={styles.detail}>
          {q.options.map((opt, i) => {
            const isCorrectOpt = i === q.correctAnswer;
            const isUserChoice = i === selected;
            const optColor = isCorrectOpt
              ? Colors.success
              : isUserChoice
              ? Colors.error
              : Colors.textMuted;
            return (
              <View key={i} style={styles.optRow}>
                {getOtpIcon(isCorrectOpt, isUserChoice, optColor)}
                <Text
                  style={[
                    styles.optText,
                    isCorrectOpt && {
                      color: Colors.success,
                      fontFamily: Fonts.SemiBold,
                    },
                  ]}
                >
                  {opt}
                </Text>
              </View>
            );
          })}
          {!isCorrect && !isSkipped && (
            <View style={styles.explanationWrap}>
              <Text style={styles.explanationText}>{q.explanation}</Text>
            </View>
          )}
        </View>
      </Animated.View>
    </Animated.View>
  );
};

export default ReviewRow;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    dash: {
      width: '40%',
      height: 2,
    },
    wrap: {
      marginBottom: rs.verticalScale(8),
      backgroundColor: Colors.bgCard,
      borderRadius: rs.moderateScale(14),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(10),
      padding: rs.scale(12),
    },
    badge: {
      width: rs.scale(32),
      height: rs.scale(32),
      borderRadius: rs.scale(10),
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    badgeIcon: { fontSize: rs.font(14), fontFamily: Fonts.Bold },
    middle: { flex: 1 },
    qNum: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Bold,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(1),
    },
    qPreview: {
      fontSize: rs.font(12.5),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    diffPill: {
      paddingHorizontal: rs.scale(6),
      paddingVertical: rs.verticalScale(3),
      borderRadius: rs.scale(6),
    },
    diffText: { fontSize: rs.font(10), fontFamily: Fonts.Bold },
    chevron: {
      fontSize: rs.font(18),
      color: Colors.textMuted,
      transform: [{ rotate: '0deg' }],
    },
    chevronOpen: { transform: [{ rotate: '90deg' }] },
    detail: {
      paddingHorizontal: rs.scale(14),
      paddingBottom: rs.scale(12),
      gap: rs.verticalScale(5),
    },
    optRow: {
      flexDirection: 'row',
      gap: rs.scale(8),
      alignItems: 'flex-start',
    },
    optIcon: {
      width: rs.scale(16),
      height: rs.scale(16),
      alignItems: 'center',
      justifyContent: 'center',
    },
    optText: {
      flex: 1,
      fontSize: rs.font(12.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      lineHeight: rs.font(18),
    },
    explanationWrap: {
      marginTop: rs.verticalScale(6),
      backgroundColor: Colors.successBg,
      borderRadius: rs.scale(8),
      padding: rs.scale(10),
      borderWidth: 1,
      borderColor: Colors.verPillBorder,
    },
    explanationText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      lineHeight: rs.font(18),
    },
  });
