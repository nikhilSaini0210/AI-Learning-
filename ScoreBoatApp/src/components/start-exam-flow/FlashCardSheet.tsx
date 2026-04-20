import {
  Animated,
  Easing,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import { MockFlashCard } from '../../screens/start-test-flow/interface';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import {
  ArrowLeftThin,
  ArrowRightThin,
  CloseIcon,
  FlashCardIcon,
} from '../../assets/icons';
import { universalStyles } from '../../styles';
import { useTheme } from '../../hooks';
import { FlashCardDetail } from '../bookmarks';
import { EmptyState, ErrorState, ScoreBoatLoader } from '../ui';

interface Props {
  visible: boolean;
  cards: MockFlashCard[];
  onClose: () => void;
  loading?: boolean;
  error?: string | null;
}

const FlashCardSheet: FC<Props> = ({
  visible,
  cards,
  onClose,
  loading,
  error,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const [idx, setIdx] = useState(0);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const sheetAnim = useRef(new Animated.Value(400)).current;

  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setIdx(0);
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }).start();
      Animated.spring(sheetAnim, {
        toValue: 0,
        friction: 9,
        tension: 65,
        useNativeDriver: false,
      }).start();
      Animated.timing(contentAnim, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
      Animated.timing(sheetAnim, {
        toValue: 400,
        duration: 260,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: false,
      }).start();
      Animated.timing(contentAnim, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [visible, backdropAnim, sheetAnim, contentAnim]);

  const card = cards[idx];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root} pointerEvents="box-none">
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[styles.sheet, { transform: [{ translateY: sheetAnim }] }]}
        >
          <LinearGradient
            colors={Colors.flashGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.hairline}
          />
          <View style={styles.handle} />

          <View style={styles.header}>
            <View>
              <View style={universalStyles.iconTextCon}>
                <FlashCardIcon s={rs.font(16)} c={Colors.flashCard} />
                <Text style={styles.title}>Flash Cards</Text>
              </View>
              {!loading && !error && cards.length > 0 && (
                <Text style={styles.counter}>
                  {idx + 1} of {cards.length}
                </Text>
              )}
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <CloseIcon s={rs.font(13)} c={Colors.textMuted} />
            </TouchableOpacity>
          </View>
          {loading ? (
            <View style={{ padding: rs.scale(20) }}>
              <ScoreBoatLoader />
            </View>
          ) : error ? (
            <View style={{ padding: rs.scale(20) }}>
              <ErrorState message={error ?? 'Failed to load flashcards'} />
            </View>
          ) : (cards ?? []).length === 0 ? (
            <View style={{ padding: rs.scale(20) }}>
              <EmptyState message="No flashcards available." />
            </View>
          ) : (
            <>
              {card && <FlashCardDetail fc={card} enterAnim={contentAnim} />}

              <View style={styles.nav}>
                <TouchableOpacity
                  onPress={() => {
                    setIdx(i => Math.max(0, i - 1));
                  }}
                  style={[styles.navBtn, idx === 0 && styles.navBtnDisabled]}
                  disabled={idx === 0}
                  activeOpacity={0.75}
                >
                  <View style={universalStyles.iconTextCon}>
                    <ArrowLeftThin s={rs.font(18)} c={Colors.flashCard} styles={styles.navArrow} />
                    <Text style={styles.navLabel}>Prev</Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.navDots}>
                  {cards.map((_, i) => (
                    <View
                      key={i}
                      style={[styles.dot, i === idx && styles.dotActive]}
                    />
                  ))}
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setIdx(i => Math.min(cards.length - 1, i + 1));
                  }}
                  style={[
                    styles.navBtn,
                    idx === cards.length - 1 && styles.navBtnDisabled,
                  ]}
                  disabled={idx === cards.length - 1}
                  activeOpacity={0.75}
                >
                  <View style={universalStyles.iconTextCon}>
                    <Text style={styles.navLabel}>Next</Text>
                    <ArrowRightThin s={rs.font(18)} c={Colors.flashCard} styles={styles.navArrow} />
                  </View>
                </TouchableOpacity>
              </View>
            </>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

export default FlashCardSheet;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    root: { ...StyleSheet.absoluteFill },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: Colors.backDropBg,
    },
    sheet: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: Colors.bgCard,
      borderTopLeftRadius: rs.moderateScale(26),
      borderTopRightRadius: rs.moderateScale(26),
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.4,
      shadowRadius: rs.scale(24),
      shadowOffset: { width: 0, height: -rs.verticalScale(6) },
      elevation: 24,
      paddingHorizontal: rs.scale(18),
    },
    hairline: {
      height: rs.verticalScale(1.5),
    },
    handle: {
      alignSelf: 'center',
      width: rs.scale(40),
      height: rs.verticalScale(4),
      borderRadius: rs.scale(2),
      backgroundColor: Colors.tabBorder,
      marginTop: rs.verticalScale(10),
      marginBottom: rs.verticalScale(4),
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: rs.verticalScale(14),
    },
    title: {
      fontSize: rs.font(18),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(4),
    },
    loading: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      textAlign: 'center',
    },
    counter: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    closeBtn: {
      width: rs.scale(32),
      height: rs.scale(32),
      borderRadius: rs.scale(16),
      backgroundColor: Colors.closeBg,
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    nav: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingTop: rs.verticalScale(10),
      paddingBottom: rs.verticalScale(24),
    },
    navBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(4),
      paddingVertical: rs.verticalScale(8),
      paddingHorizontal: rs.scale(4),
    },
    navBtnDisabled: { opacity: 0.3 },
    navArrow: {
     marginBottom: rs.verticalScale(3),
    },
    navLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.flashCard,
    },
    navDots: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: rs.scale(6),
    },
    dot: {
      width: rs.scale(6),
      height: rs.scale(6),
      borderRadius: rs.scale(3),
      backgroundColor: Colors.tabBorder,
    },
    dotActive: {
      backgroundColor: Colors.flashCard,
      width: rs.scale(14),
    },
  });
