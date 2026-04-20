import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useCallback, useEffect, useMemo, useRef } from 'react';
import { Bookmark, FlashcardData } from '../../api';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import KeywordPills from './KeywordPills';
import { universalStyles } from '../../styles';
import { usePressScale, useTheme } from '../../hooks';
import {
  ArrowRightThin,
  CheckIcon,
  DeleteIcon,
  FlashCardIcon,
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

const ENTER_INPUT_RANGE = [0, 1];
const ENTER_OUTPUT_RANGE = [rs.verticalScale(20), 0];
const SEL_BORDER_INPUT_RANGE = [0, 1];

const MAX_ENTRY_DELAY = 400;
const ENTRY_DURATION = 340;
const ENTRY_DELAY_STEP = 55;
const SEL_BORDER_DURATION = 200;

const FlashcardCard: FC<Props> = ({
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
  const fc = item.flashcard as FlashcardData;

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

  const hasKeywords = !!fc.keywords?.length;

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
              colors={Colors.flashVerGradient}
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
                      <FlashCardIcon c={Colors.flashCard} s={rs.font(10.5)} />
                      <Text style={styles.typeText}>Flash Card</Text>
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

              {(!!fc.subject || !!fc.topic) && (
                <View style={styles.subjectRow}>
                  {!!fc.subject && (
                    <View style={styles.subjectPill}>
                      <Text style={styles.subjectText}>{fc.subject}</Text>
                    </View>
                  )}
                  {!!fc.topic && (
                    <Text style={styles.topic} numberOfLines={1}>
                      {fc.topic}
                    </Text>
                  )}
                </View>
              )}

              {!!fc.heading && (
                <Text style={styles.heading} numberOfLines={2}>
                  {fc.heading}
                </Text>
              )}

              {!!fc.concept && (
                <Text style={styles.conceptPreview} numberOfLines={2}>
                  {fc.concept}
                </Text>
              )}

              {hasKeywords && <KeywordPills keywords={fc.keywords} />}

              {!isSelecting && (
                <View
                  style={[universalStyles.iconTextCon, universalStyles.hint]}
                >
                  <Text style={styles.tapHint}>Tap to read full concept</Text>
                  <ArrowRightThin c={Colors.flashCard} s={rs.font(10.5)} />
                </View>
              )}
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default FlashcardCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(18),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      shadowColor: Colors.flashCard,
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
      color: Colors.flashCard,
    },
    topRight: { flexDirection: 'row', alignItems: 'center', gap: rs.scale(6) },
    deleteBtn: { padding: rs.scale(4) },
    subjectRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      marginBottom: rs.verticalScale(6),
    },
    subjectPill: {
      backgroundColor: Colors.flashCardBg,
      borderRadius: rs.scale(6),
      borderWidth: 1,
      borderColor: Colors.flashCardBorder,
      paddingHorizontal: rs.scale(7),
      paddingVertical: rs.verticalScale(2),
    },
    subjectText: {
      fontSize: rs.font(10),
      fontFamily: Fonts.SemiBold,
      color: Colors.flashCard,
    },
    topic: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      flex: 1,
    },
    heading: {
      fontSize: rs.font(14.5),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      lineHeight: rs.font(20),
      marginBottom: rs.verticalScale(4),
    },
    conceptPreview: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      lineHeight: rs.font(18),
      marginTop: rs.verticalScale(4),
    },
    cardOuter: {
      borderRadius: rs.moderateScale(18),
      borderWidth: 1.5,
      marginBottom: rs.verticalScale(12),
      overflow: 'hidden',
    },
    tapHint: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Medium,
      color: Colors.flashCard,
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
  });
