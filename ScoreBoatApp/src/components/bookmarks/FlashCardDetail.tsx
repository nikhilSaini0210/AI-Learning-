import {
  Animated,
  Easing,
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
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { FlashcardData } from '../../api';
import { CardTopBandge, KeyWords } from '../Question';
import { universalStyles } from '../../styles';
import { BookOpenIcon, BulbIcon, RefreshIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  fc: FlashcardData;
  enterAnim: Animated.Value;
}

const FlashCardDetail: FC<Props> = ({ fc, enterAnim }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const [flipped, setFlipped] = useState(false);

  const frontOpac = useRef(new Animated.Value(1)).current;
  const backOpac = useRef(new Animated.Value(0)).current;
  const frontScaleX = useRef(new Animated.Value(1)).current;
  const backScaleX = useRef(new Animated.Value(0.85)).current;
  const flipAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isScrolling = useRef(false);

  useEffect(() => {
    return () => {
      flipAnimRef.current?.stop();
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const enterAnimStyle = useMemo(
    () => ({
      opacity: enterAnim,
      transform: [
        {
          translateY: enterAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [rs.verticalScale(30), 0],
          }),
        },
      ],
    }),
    [enterAnim],
  );

  const flipCard = useCallback(() => {
    if (isScrolling.current) return;
    const toBack = !flipped;

    flipAnimRef.current?.stop();

    const outAnim = Animated.parallel([
      Animated.timing(toBack ? frontOpac : backOpac, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(toBack ? frontScaleX : backScaleX, {
        toValue: 0.88,
        duration: 100,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    const inAnim = Animated.parallel([
      Animated.timing(toBack ? backOpac : frontOpac, {
        toValue: 1,
        duration: 220,
        delay: 80,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(toBack ? backScaleX : frontScaleX, {
        toValue: 1,
        friction: 7,
        tension: 80,
        delay: 80,
        useNativeDriver: true,
      }),
    ]);

    flipAnimRef.current = Animated.sequence([outAnim, inAnim]);
    flipAnimRef.current.start();
    setFlipped(toBack);
  }, [flipped, frontOpac, backOpac, frontScaleX, backScaleX]);

  const handleScrollBegin = useCallback(() => {
    isScrolling.current = true;
  }, []);

  const handleScrollEnd = useCallback(() => {
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => {
      isScrolling.current = false;
    }, 150);
  }, []);

  const handleMomentumEnd = useCallback(() => {
    isScrolling.current = false;
  }, []);

  const hasKeywords = fc?.keywords && fc.keywords.length > 0;

  return (
    <Animated.View style={[styles.wrap, enterAnimStyle]}>
      <CardTopBandge
        topic={fc?.topic}
        isFlash
        subject={fc?.subject}
        difficulty={fc?.difficulty}
      />

      <View style={styles.flipIndicatorRow}>
        <View style={[styles.flipDot, !flipped && styles.flipDotActive]} />
        <View style={[styles.flipDot, flipped && styles.flipDotActiveGreen]} />
        <Text style={styles.flipIndicatorLabel}>
          {flipped ? 'Concept' : 'Heading'}
        </Text>
      </View>

      <View style={styles.cardContainer}>
        <Animated.View
          style={[
            styles.face,
            styles.front,
            { opacity: frontOpac, transform: [{ scaleX: frontScaleX }] },
          ]}
          pointerEvents={flipped ? 'none' : 'auto'}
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
              style={styles.faceTopLine}
            />
            <TouchableOpacity
              onPress={flipCard}
              activeOpacity={0.88}
              style={styles.faceBody}
              accessibilityRole="button"
              accessibilityLabel="Tap to reveal concept"
            >
              <View style={styles.faceBadge}>
                <BookOpenIcon s={rs.font(13)} c={Colors.flashCard} />
                <Text style={styles.faceBadgeText}>Heading</Text>
              </View>
              <View style={styles.headingWrap}>
                <Text style={styles.headingText}>{fc?.heading}</Text>
              </View>
              <View style={styles.flipHint}>
                <View style={universalStyles.iconTextCon}>
                  <Text style={styles.flipHintText}>Tap to reveal concept</Text>
                  <RefreshIcon c={Colors.flipText} s={rs.font(8)} />
                </View>
              </View>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>

        <Animated.View
          style={[
            styles.face,
            styles.back,
            { opacity: backOpac, transform: [{ scaleX: backScaleX }] },
          ]}
          pointerEvents={flipped ? 'auto' : 'none'}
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
              style={styles.faceTopLine}
            />
            <View style={styles.faceBody}>
              <View style={styles.faceBadge}>
                <BulbIcon s={rs.font(13)} c={Colors.gold} />
                <Text style={[styles.faceBadgeText, { color: Colors.success }]}>
                  Concept
                </Text>
              </View>
              <ScrollView
                style={styles.conceptScroll}
                showsVerticalScrollIndicator={false}
                bounces={false}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled
                onScrollBeginDrag={handleScrollBegin}
                onScrollEndDrag={handleScrollEnd}
                onMomentumScrollEnd={handleMomentumEnd}
              >
                <Text style={styles.conceptText}>{fc?.concept}</Text>
                <View style={styles.conceptSpacer} />
              </ScrollView>
              <TouchableOpacity
                onPress={flipCard}
                activeOpacity={0.7}
                style={styles.flipHint}
                accessibilityRole="button"
                accessibilityLabel="Tap to flip back"
              >
                <View style={universalStyles.iconTextCon}>
                  <Text style={[styles.flipHintText, styles.conceptColor]}>
                    Tap to flip back
                  </Text>
                  <RefreshIcon c={Colors.conceptText} s={rs.font(8)} />
                </View>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>
      </View>

      {hasKeywords ? <KeyWords keywords={fc.keywords} /> : null}
    </Animated.View>
  );
};

export default FlashCardDetail;

const CARD_H = rs.verticalScale(350);

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: { flex: 1 },
    flipIndicatorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      marginBottom: rs.verticalScale(10),
    },
    flipDot: {
      width: rs.scale(6),
      height: rs.scale(6),
      borderRadius: rs.scale(3),
      backgroundColor: Colors.tabBorder,
    },
    flipDotActive: {
      backgroundColor: Colors.flashCard,
      width: rs.scale(18),
    },
    flipDotActiveGreen: {
      backgroundColor: Colors.success,
      width: rs.scale(18),
    },
    flipIndicatorLabel: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Medium,
      color: Colors.textMuted,
    },
    cardContainer: {
      width: '100%',
      height: CARD_H,
      marginBottom: rs.verticalScale(24),
    },
    face: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: rs.moderateScale(22),
      overflow: 'hidden',
      borderWidth: 1.5,
    },
    front: {
      borderColor: Colors.frontBorder,
      shadowColor: Colors.gold,
      shadowOpacity: 0.14,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
    },
    back: {
      borderColor: Colors.backBorder,
      shadowColor: Colors.success,
      shadowOpacity: 0.14,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
    },
    faceGrad: { flex: 1 },
    faceTopLine: {
      height: rs.verticalScale(2),
    },
    faceBody: {
      flex: 1,
      padding: rs.scale(20),
      paddingTop: rs.verticalScale(14),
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
    headingText: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      lineHeight: rs.font(30),
    },
    conceptScroll: { flex: 1 },
    conceptText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      lineHeight: rs.font(22),
    },
    conceptSpacer: {
      height: rs.verticalScale(48),
    },
    flipHint: {
      marginTop: rs.verticalScale(12),
      alignItems: 'flex-end',
    },
    flipHintText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Medium,
      color: Colors.flipText,
      marginTop: rs.verticalScale(2),
    },
    conceptColor: {
      color: Colors.conceptText,
    },
  });
