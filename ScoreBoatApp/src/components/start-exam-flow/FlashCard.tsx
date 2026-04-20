import {
  Animated,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { CARD_H, CARD_W, SWIPE_THRESHOLD } from './constants';
import { Flashcard, useTheme } from '../../hooks';
import {
  ArrowLeftThin,
  BookOpenIcon,
  BulbIcon,
  CheckIcon,
  RefreshIcon,
  TagIcon,
} from '../../assets/icons';
import { universalStyles } from '../../styles';

interface Props {
  card: Flashcard;
  index: number;
  total: number;
  onGotIt: () => void;
  onPrev: () => void;
}

const FlashCard: FC<Props> = ({ card, onGotIt, onPrev, index }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const [flipped, setFlipped] = useState(false);

  const flipAnim = useRef(new Animated.Value(0)).current;
  const swipeX = useRef(new Animated.Value(0)).current;
  const swipeOpac = useRef(new Animated.Value(1)).current;
  const enterAnim = useRef(new Animated.Value(0)).current;
  const gotItOpac = useRef(new Animated.Value(0)).current;
  const reviewOpac = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    flipAnim.setValue(0);
    swipeX.setValue(0);
    swipeOpac.setValue(1);
    gotItOpac.setValue(0);
    reviewOpac.setValue(0);
    setFlipped(false);

    const animated = Animated.spring(enterAnim, {
      toValue: 1,
      friction: 7,
      tension: 60,
      useNativeDriver: true,
    });
    animated.start();

    return () => animated.stop();
  }, [enterAnim, flipAnim, gotItOpac, reviewOpac, swipeOpac, swipeX]);

  const doFlip = useCallback(() => {
    Animated.spring(flipAnim, {
      toValue: flipped ? 0 : 1,
      friction: 8,
      tension: 80,
      useNativeDriver: true,
    }).start();
    setFlipped(f => !f);
  }, [flipped, flipAnim]);

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const backRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  const frontOpacity = flipAnim.interpolate({
    inputRange: [0.45, 0.55],
    outputRange: [1, 0],
  });

  const backOpacity = flipAnim.interpolate({
    inputRange: [0.45, 0.55],
    outputRange: [0, 1],
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 8 && Math.abs(g.dy) < 60,
      onPanResponderMove: (_, g) => {
        swipeX.setValue(g.dx);
        if (g.dx > 20) {
          gotItOpac.setValue(Math.min(g.dx / 100, 1));
          reviewOpac.setValue(0);
        } else if (g.dx < -20) {
          reviewOpac.setValue(Math.min(-g.dx / 100, 1));
          gotItOpac.setValue(0);
        } else {
          gotItOpac.setValue(0);
          reviewOpac.setValue(0);
        }
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx > SWIPE_THRESHOLD && index > 0) {
          Animated.parallel([
            Animated.timing(swipeX, {
              toValue: rs.screenWidth * 1.2,
              duration: 260,
              useNativeDriver: true,
            }),
            Animated.timing(swipeOpac, {
              toValue: 0,
              duration: 220,
              useNativeDriver: true,
            }),
          ]).start(() => onPrev());
        } else if (g.dx < -SWIPE_THRESHOLD) {
          Animated.parallel([
            Animated.timing(swipeX, {
              toValue: -rs.screenWidth * 1.2,
              duration: 260,
              useNativeDriver: true,
            }),
            Animated.timing(swipeOpac, {
              toValue: 0,
              duration: 220,
              useNativeDriver: true,
            }),
          ]).start(() => onGotIt());
        } else {
          Animated.spring(swipeX, {
            toValue: 0,
            friction: 7,
            tension: 100,
            useNativeDriver: true,
          }).start();
          gotItOpac.setValue(0);
          reviewOpac.setValue(0);
        }
      },
    }),
  ).current;

  const cardRotation = swipeX.interpolate({
    inputRange: [-rs.screenWidth, 0, rs.screenWidth],
    outputRange: ['-12deg', '0deg', '12deg'],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: Animated.multiply(enterAnim, swipeOpac),
          transform: [
            {
              scale: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.88, 1],
              }),
            },
            { translateX: swipeX },
            { rotate: cardRotation },
          ],
        },
      ]}
      {...panResponder.panHandlers}
    >
      <Animated.View
        style={[
          styles.swipeHint,
          styles.swipeHintRight,
          { opacity: gotItOpac },
        ]}
      >
        <View style={universalStyles.iconTextCon}>
          <ArrowLeftThin s={rs.font(14)} c={Colors.gold} />
          <Text style={styles.swipeHintTextAmber}>Back</Text>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.swipeHint,
          styles.swipeHintLeft,
          { opacity: reviewOpac },
        ]}
      >
        <View style={universalStyles.iconTextCon}>
          <CheckIcon s={rs.font(14)} c={Colors.success} />
          <Text style={styles.swipeHintTextGreen}>Got it!</Text>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.face,
          {
            opacity: frontOpacity,
            transform: [{ rotateY: frontRotate }],
          },
        ]}
      >
        <LinearGradient
          colors={Colors.headingBgGradient}
          style={styles.faceGrad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <LinearGradient
            colors={Colors.flashGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topLine}
          />

          <View style={styles.faceBody}>
            <View style={styles.metaRow}>
              <View style={styles.subjectPill}>
                <Text style={styles.subjectText}>{card.subject}</Text>
              </View>
            </View>

            <View style={styles.faceBadge}>
              <BookOpenIcon s={rs.font(13)} c={Colors.flashCard} />
              <Text style={styles.faceBadgeText}>Heading</Text>
            </View>

            <View style={styles.headingWrap}>
              <Text style={styles.heading}>{card.heading}</Text>
            </View>

            <Text style={styles.topic}>{card.topic}</Text>
          </View>

          <TouchableOpacity
            onPress={doFlip}
            style={styles.flipHint}
            activeOpacity={0.7}
          >
            <View style={universalStyles.iconTextCon}>
              <Text style={styles.flipHintText}>Tap to reveal concept</Text>
              <RefreshIcon c={Colors.flipText} s={rs.font(9)} />
            </View>
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>

      <Animated.View
        style={[
          styles.face,
          styles.backFace,
          {
            opacity: backOpacity,
            transform: [{ rotateY: backRotate }],
          },
        ]}
      >
        <LinearGradient
          colors={Colors.conceptBgGradient}
          style={styles.faceGrad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <LinearGradient
            colors={Colors.successGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topLine}
          />

          <ScrollView
            style={styles.faceBody}
            showsVerticalScrollIndicator={false}
          >
            <View style={universalStyles.iconTextCon}>
              <BulbIcon
                s={rs.font(12)}
                c={Colors.goldLight}
                styles={{ marginBottom: rs.verticalScale(12) }}
              />
              <Text style={styles.conceptLabel}>Concept</Text>
            </View>

            <Text style={styles.concept}>{card.concept}</Text>

            {card.keywords.length > 0 && (
              <View style={styles.keywordsSection}>
                <View style={universalStyles.iconTextCon}>
                  <TagIcon
                    s={rs.font(11)}
                    c={Colors.goldLight}
                    styles={{ marginBottom: rs.verticalScale(8) }}
                  />
                  <Text style={styles.keywordsLabel}>Keywords</Text>
                </View>
                <View style={styles.keywordsRow}>
                  {card.keywords.map((kw, i) => (
                    <View key={i} style={styles.keywordPill}>
                      <Text style={styles.keywordText}>{kw}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
            <View style={{ height: rs.verticalScale(60) }} />
          </ScrollView>

          <TouchableOpacity
            onPress={doFlip}
            style={[styles.flipHint, { borderTopColor: Colors.backBorder }]}
            activeOpacity={0.7}
          >
            <View style={universalStyles.iconTextCon}>
              <Text
                style={[styles.flipHintText, { color: Colors.conceptText }]}
              >
                Tap to flip back
              </Text>
              <RefreshIcon c={Colors.conceptText} s={rs.font(9)} />
            </View>
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>
    </Animated.View>
  );
};

export default FlashCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    container: {
      width: CARD_W,
      height: CARD_H,
      position: 'relative',
      alignSelf: 'center',
    },
    face: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      borderRadius: rs.moderateScale(24),
      borderWidth: 1,
      borderColor: Colors.frontBorder,
      overflow: 'hidden',
      backfaceVisibility: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.12,
      shadowRadius: rs.scale(20),
      shadowOffset: { width: 0, height: rs.verticalScale(6) },
    },
    backFace: {
      borderColor: Colors.backBorder,
      shadowColor: Colors.success,
    },
    faceGrad: { flex: 1 },
    topLine: { height: rs.verticalScale(2) },
    faceBody: {
      flex: 1,
      padding: rs.scale(20),
    },
    metaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: rs.verticalScale(18),
    },
    diffBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(8),
      borderRadius: rs.scale(20),
    },
    subjectPill: {
      backgroundColor: Colors.goldBg,
      borderRadius: rs.scale(8),
      borderWidth: 1,
      borderColor: Colors.goldBorder,
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(3),
    },
    subjectText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
    faceLabel: {
      fontSize: rs.font(11),
      fontFamily: Fonts.SemiBold,
      color: Colors.goldDim,
      letterSpacing: rs.scale(0.4),
      marginBottom: rs.verticalScale(10),
    },
    faceBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(5),
      marginBottom: rs.verticalScale(16),
    },
    faceBadgeText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.SemiBold,
      color: Colors.flashCard,
      letterSpacing: rs.scale(0.4),
    },
    headingWrap: {
      flex: 1,
      justifyContent: 'center',
    },
    heading: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      lineHeight: rs.font(30),
    },
    topic: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(8),
    },
    flipHint: {
      paddingHorizontal: rs.scale(22),
      paddingVertical: rs.verticalScale(14),
      alignItems: 'flex-end',
      borderTopWidth: 1,
      borderTopColor: Colors.frontBorder,
    },
    flipHintText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Medium,
      color: Colors.flipText,
    },
    conceptLabel: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      color: Colors.success,
      marginBottom: rs.verticalScale(10),
      letterSpacing: rs.scale(0.3),
    },
    concept: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      lineHeight: rs.font(22),
    },
    keywordsSection: { marginTop: rs.verticalScale(18) },
    keywordsLabel: {
      fontSize: rs.font(11),
      fontFamily: Fonts.SemiBold,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(8),
    },
    keywordsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: rs.scale(6) },
    keywordPill: {
      backgroundColor: Colors.pillBg,
      borderRadius: rs.scale(8),
      borderWidth: 1,
      borderColor: Colors.pillBorder,
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(3),
    },
    keywordText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    swipeHint: {
      position: 'absolute',
      top: rs.verticalScale(20),
      zIndex: 10,
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(8),
      borderRadius: rs.scale(12),
      borderWidth: 2,
    },
    swipeHintRight: {
      right: rs.scale(16),
      borderColor: Colors.gold,
      backgroundColor: Colors.bgGold,
    },
    swipeHintLeft: {
      right: rs.scale(16),
      borderColor: Colors.success,
      backgroundColor: Colors.verPillBg,
    },
    swipeHintTextGreen: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Bold,
      color: Colors.success,
    },
    swipeHintTextAmber: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
  });
