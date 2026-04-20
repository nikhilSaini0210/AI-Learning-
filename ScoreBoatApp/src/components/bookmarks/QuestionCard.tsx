import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useCallback, useEffect, useMemo, useRef } from 'react';
import { Bookmark, QuestionData } from '../../api';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import KeywordPills from './KeywordPills';
import LinearGradient from 'react-native-linear-gradient';
import { universalStyles } from '../../styles';
import { usePressScale, useTheme } from '../../hooks';
import {
  ArrowRightThin,
  CheckIcon,
  DeleteIcon,
  HelpCircle,
} from '../../assets/icons';

interface Props {
  item: Bookmark;
  index: number;
  onDelete: (id: string) => void;
  onPress: (item: Bookmark) => void;
  onLongPress: (id: string) => void;
  isSelecting: boolean;
  isSelected: boolean;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;
const ENTER_INPUT_RANGE = [0, 1];
const ENTER_OUTPUT_RANGE = [rs.verticalScale(20), 0];
const SEL_BORDER_INPUT_RANGE = [0, 1];

const ENTRY_DURATION = 340;
const ENTRY_DELAY_STEP = 55;
const MAX_ENTRY_DELAY = 400;
const SEL_BORDER_DURATION = 200;
const PREVIEW_OPTION_COUNT = 2;

const QuestionCard: FC<Props> = ({
  index,
  item,
  onDelete,
  onPress,
  onLongPress,
  isSelected,
  isSelecting,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const q = item.question as QuestionData;

  const enterAnim = useRef(new Animated.Value(0)).current;
  const selBorder = useRef(new Animated.Value(0)).current;
  const { onIn, onOut, pressScale } = usePressScale();

  useEffect(() => {
    const anim = Animated.timing(enterAnim, {
      toValue: 1,
      duration: ENTRY_DURATION,
      delay: Math.min(index * ENTRY_DELAY_STEP, MAX_ENTRY_DELAY),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => {
      anim.stop();
      enterAnim.stopAnimation();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const anim = Animated.timing(selBorder, {
      toValue: isSelected ? 1 : 0,
      duration: SEL_BORDER_DURATION,
      useNativeDriver: false,
    });
    anim.start();
    return () => {
      anim.stop();
      selBorder.stopAnimation();
    };
  }, [isSelected]); // eslint-disable-line react-hooks/exhaustive-deps

  const borderColor = useMemo(
    () =>
      selBorder.interpolate({
        inputRange: SEL_BORDER_INPUT_RANGE,
        outputRange: [Colors.tabBorder, Colors.error],
      }),
    [selBorder, Colors.tabBorder, Colors.error],
  );

  const translateY = useMemo(
    () =>
      enterAnim.interpolate({
        inputRange: ENTER_INPUT_RANGE,
        outputRange: ENTER_OUTPUT_RANGE,
      }),
    [enterAnim],
  );

  const handlePress = useCallback(
    () => (isSelecting ? onLongPress(item._id) : onPress(item)),
    [isSelecting, onLongPress, onPress, item],
  );

  const handleLongPress = useCallback(
    () => onLongPress(item._id),
    [onLongPress, item._id],
  );

  const handleDelete = useCallback(
    () => onDelete(item._id),
    [onDelete, item._id],
  );

  const previewOptions = useMemo(
    () => q.options?.slice(0, PREVIEW_OPTION_COUNT) ?? [],
    [q.options],
  );

  const remainingCount = (q.options?.length ?? 0) - PREVIEW_OPTION_COUNT;
  const hasOptions = !!q.options?.length;
  const hasKeywords = !!q.keywords?.length;

  return (
    <Animated.View
      style={{
        opacity: enterAnim,
        transform: [{ translateY }, { scale: pressScale }],
      }}
    >
      <TouchableOpacity
        onPress={handlePress}
        onLongPress={handleLongPress}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
        delayLongPress={350}
      >
        <Animated.View style={[styles.cardOuter, { borderColor }]}>
          <View style={styles.card}>
            <LinearGradient
              colors={Colors.goldGradient}
              style={styles.accentBar}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />
            <View style={styles.content}>
              <View style={styles.topRow}>
                <View style={styles.typeTag}>
                  {isSelecting ? (
                    <View
                      style={[
                        styles.checkbox,
                        isSelected && styles.checkboxSelected,
                      ]}
                    >
                      {isSelected && (
                        <CheckIcon s={rs.font(12)} c={Colors.white} />
                      )}
                    </View>
                  ) : (
                    <View style={universalStyles.iconTextCon}>
                      <HelpCircle c={Colors.goldDim} s={rs.font(10.5)} />
                      <Text style={styles.typeText}>Question</Text>
                    </View>
                  )}
                </View>

                {!isSelecting && (
                  <View style={styles.topRight}>
                    <TouchableOpacity
                      onPress={handleDelete}
                      style={styles.deleteBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      <DeleteIcon s={rs.font(14)} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {!!q.subject && (
                <View style={styles.subjectRow}>
                  <View style={styles.subjectPill}>
                    <Text style={styles.subjectText}>{q.subject}</Text>
                  </View>
                </View>
              )}

              {!!q.question && (
                <Text style={styles.questionText} numberOfLines={2}>
                  {q.question}
                </Text>
              )}

              {hasOptions && (
                <View style={styles.optionsPreview}>
                  {previewOptions.map((opt, i) => (
                    <View key={i} style={styles.optionRow}>
                      <View style={styles.optionLabel}>
                        <Text style={styles.optionLabelText}>
                          {OPTION_LABELS[i]}
                        </Text>
                      </View>
                      <Text style={styles.optionText} numberOfLines={1}>
                        {opt}
                      </Text>
                    </View>
                  ))}
                  {remainingCount > 0 && (
                    <Text style={styles.moreOptions}>
                      +{remainingCount} more options…
                    </Text>
                  )}
                </View>
              )}

              {hasKeywords && <KeywordPills keywords={q.keywords} />}

              {!isSelecting && (
                <View
                  style={[universalStyles.iconTextCon, universalStyles.hint]}
                >
                  <Text style={styles.tapHint}>
                    Tap to see answer & explanation
                  </Text>
                  <ArrowRightThin c={Colors.goldDim} s={rs.font(10.5)} />
                </View>
              )}
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default QuestionCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(18),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.06,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 4,
    },
    accentBar: { width: rs.scale(3.5) },
    content: { flex: 1, padding: rs.scale(14) },
    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: rs.verticalScale(8),
    },
    typeTag: { flexDirection: 'row', alignItems: 'center', gap: rs.scale(4) },
    typeText: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.SemiBold,
      color: Colors.goldDim,
    },
    topRight: { flexDirection: 'row', alignItems: 'center', gap: rs.scale(6) },
    deleteBtn: { padding: rs.scale(4) },
    subjectRow: { marginBottom: rs.verticalScale(6) },
    subjectPill: {
      alignSelf: 'flex-start',
      backgroundColor: Colors.goldBg,
      borderRadius: rs.scale(6),
      borderWidth: 1,
      borderColor: Colors.goldBorder,
      paddingHorizontal: rs.scale(7),
      paddingVertical: rs.verticalScale(2),
    },
    subjectText: {
      fontSize: rs.font(10),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },
    questionText: {
      fontSize: rs.font(13.5),
      fontFamily: Fonts.Medium,
      color: Colors.textPrimary,
      lineHeight: rs.font(20),
      marginBottom: rs.verticalScale(10),
    },
    optionsPreview: {
      gap: rs.verticalScale(4),
      marginTop: rs.verticalScale(6),
    },
    optionRow: { flexDirection: 'row', alignItems: 'center', gap: rs.scale(6) },
    optionLabel: {
      width: rs.scale(22),
      height: rs.scale(22),
      borderRadius: rs.scale(11),
      backgroundColor: 'rgba(138,155,181,0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    optionLabelText: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Bold,
      color: Colors.textMuted,
    },
    optionText: {
      flex: 1,
      fontSize: rs.font(12.5),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    cardOuter: {
      borderRadius: rs.moderateScale(18),
      borderWidth: 1.5,
      marginBottom: rs.verticalScale(12),
      overflow: 'hidden',
    },
    checkbox: {
      width: rs.scale(22),
      height: rs.scale(22),
      borderRadius: rs.scale(11),
      borderWidth: 2,
      borderColor: Colors.textMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxSelected: {
      backgroundColor: Colors.error,
      borderColor: Colors.error,
    },
    moreOptions: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(3),
      paddingLeft: rs.scale(30),
    },
    tapHint: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Medium,
      color: Colors.goldDim,
      opacity: 0.8,
    },
  });
