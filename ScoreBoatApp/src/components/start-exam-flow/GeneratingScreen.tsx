import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';
import {
  ClipBoardIcon,
  FlashCardIcon,
  StartFourPoints,
  TrophyIcon,
} from '../../assets/icons';

interface Props {
  step: number;
  progress: number;
  type: 'flashcards' | 'take_exam' | 'prep_test';
}

const getColors = (Colors: AppColors) => ({
  flashcards: {
    accent: Colors.flashCard,
    gradient: Colors.flashCardLGradient,
    border: Colors.flashLBorder,
    icon: <FlashCardIcon c={Colors.flashCard} s={rs.font(30)} />,
  },
  take_exam: {
    accent: Colors.exam,
    gradient: Colors.gradientExam,
    border: Colors.softGoldBorder,
    icon: <TrophyIcon c={Colors.exam} s={rs.font(30)} />,
  },
  prep_test: {
    accent: Colors.mock,
    gradient: Colors.gradientMock,
    border: Colors.mockBorder,
    icon: <ClipBoardIcon c={Colors.mock} s={rs.font(30)} />,
  },
});

const GEN_STEPS_F = [
  { icon: '✓', label: 'Analyzing your flashcard requirements' },
  { icon: '✓', label: 'Generating AI-powered flashcards' },
  { icon: '●', label: 'Optimizing difficulty levels' },
  { icon: '○', label: 'Finalizing your personalized flashcard' },
];

const GEN_STEPS_M = [
  { icon: '✓', label: 'Analyzing your mock test requirements' },
  { icon: '✓', label: 'Generating AI-powered mock tests' },
  { icon: '●', label: 'Optimizing difficulty levels' },
  { icon: '○', label: 'Finalizing your personalized mock test' },
];

const GEN_STEPS_E = [
  { icon: '✓', label: 'Analyzing your ai exam requirements' },
  { icon: '✓', label: 'Generating AI-powered ai exams' },
  { icon: '●', label: 'Optimizing difficulty levels' },
  { icon: '○', label: 'Finalizing your personalized ai exam' },
];

const GeneratingScreen: FC<Props> = ({ step, progress, type }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const COLORS = useMemo(() => getColors(Colors), [Colors]);
  const themeColors = COLORS[type];

  const themeLabel = useMemo(() => {
    if (type === 'flashcards') return 'Flashcards';
    else if (type === 'take_exam') return 'AI Exam';
    else return 'Mock Test';
  }, [type]);

  const steps = useMemo(() => {
    if (type === 'flashcards') return GEN_STEPS_F;
    else if (type === 'take_exam') return GEN_STEPS_E;
    else return GEN_STEPS_M;
  }, [type]);

  const barAnim = useRef(new Animated.Value(0)).current;
  const iconBounce = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.parallel([
      Animated.spring(iconBounce, {
        toValue: 1,
        friction: 5,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]);

    animated.start();

    return () => animated.stop();
  }, [iconBounce, fadeIn]);

  useEffect(() => {
    const animated = Animated.timing(barAnim, {
      toValue: progress / 100,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    animated.start();

    return () => animated.stop();
  }, [progress, barAnim]);

  const barWidth = barAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.wrap, { opacity: fadeIn }]}>
      <Animated.View
        style={[
          styles.iconWrap,
          {
            transform: [
              {
                scale: iconBounce.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.7, 1],
                }),
              },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={themeColors.gradient}
          style={[
            styles.iconCircle,
            {
              borderColor: themeColors.border,
              shadowColor: themeColors.accent,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {themeColors.icon}
          <StartFourPoints
            styles={styles.iconStar}
            s={rs.font(12)}
            c={themeColors.accent}
          />
        </LinearGradient>
      </Animated.View>
      <Text style={styles.title}>
        Generating {themeLabel}
        {'\n'}with AI...
      </Text>
      <Text style={styles.subtitle}>This may take 10-15 seconds</Text>

      <View style={styles.barSection}>
        <View style={styles.barTrack}>
          <Animated.View
            style={[
              styles.barFill,
              {
                width: barWidth,
                backgroundColor: themeColors.accent,
                shadowColor: themeColors.accent,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.barShimmer,
              {
                opacity: barAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0, 0.6, 0],
                }),
              },
            ]}
          />
        </View>
        <View style={styles.barLabels}>
          <Text style={styles.barLabel}>Progress</Text>
          <Text style={[styles.barPct, { color: themeColors.accent }]}>
            {progress}%
          </Text>
        </View>
      </View>

      <View style={styles.steps}>
        {steps.map((s, i) => {
          const isDone = i < step;
          const isActive = i === step;
          const isPending = i > step;
          return (
            <View key={i} style={styles.stepRow}>
              {isDone ? (
                <View style={[styles.stepDot, styles.stepDotDone]}>
                  <Text style={styles.stepDotCheck}>✓</Text>
                </View>
              ) : isActive ? (
                <View
                  style={[
                    styles.stepDot,
                    { backgroundColor: themeColors.accent },
                  ]}
                >
                  <ActivityIndicator
                    size="small"
                    color={Colors.white}
                    style={{ transform: [{ scale: 0.7 }] }}
                  />
                </View>
              ) : (
                <View style={[styles.stepDot, styles.stepDotPending]} />
              )}
              <Text
                style={[
                  styles.stepLabel,
                  isDone && styles.stepLabelDone,
                  isActive && styles.stepLabelActive,
                  isPending && styles.stepLabelPending,
                ]}
              >
                {s.label}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.footerNote}>
        Please wait while we create your personalized exam experience
      </Text>
    </Animated.View>
  );
};

export default GeneratingScreen;

const ICON_SIZE = rs.scale(100);

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: rs.wp(8),
      paddingBottom: rs.verticalScale(20),
    },
    iconWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: rs.verticalScale(28),
      width: ICON_SIZE,
      height: ICON_SIZE,
    },
    ringOuter: {
      position: 'absolute',
      width: ICON_SIZE,
      height: ICON_SIZE,
      borderRadius: ICON_SIZE / 2,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    ringInner: {
      width: ICON_SIZE,
      height: ICON_SIZE,
      borderRadius: ICON_SIZE / 2,
    },
    iconCircle: {
      width: ICON_SIZE * 0.78,
      height: ICON_SIZE * 0.78,
      borderRadius: ICON_SIZE * 0.28,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      shadowOpacity: 0.3,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
    },
    iconStar: {
      position: 'absolute',
      top: rs.scale(6),
      right: rs.scale(8),
    },

    title: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      textAlign: 'center',
      lineHeight: rs.font(30),
      marginBottom: rs.verticalScale(6),
    },
    subtitle: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(24),
    },

    barSection: { width: '100%', marginBottom: rs.verticalScale(24) },
    barTrack: {
      height: rs.verticalScale(8),
      backgroundColor: Colors.tabBorder,
      borderRadius: rs.scale(4),
      overflow: 'hidden',
      marginBottom: rs.verticalScale(8),
      position: 'relative',
    },
    barFill: {
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      borderRadius: rs.scale(4),
      shadowOpacity: 0.6,
      shadowRadius: rs.scale(4),
      elevation: 3,
    },
    barShimmer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      right: 0,
      width: rs.scale(40),
      borderRadius: rs.scale(4),
    },
    barLabels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    barLabel: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    barPct: { fontSize: rs.font(13), fontFamily: Fonts.Bold },

    steps: {
      width: '100%',
      gap: rs.verticalScale(14),
      marginBottom: rs.verticalScale(24),
    },
    stepRow: { flexDirection: 'row', alignItems: 'center', gap: rs.scale(12) },
    stepDot: {
      width: rs.scale(26),
      height: rs.scale(26),
      borderRadius: rs.scale(13),
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    stepDotDone: { backgroundColor: Colors.success },
    stepDotPending: { backgroundColor: Colors.tabBorder },
    stepDotCheck: {
      fontSize: rs.font(12),
      color: Colors.white,
      fontFamily: Fonts.Bold,
    },
    stepLabel: { fontSize: rs.font(13), fontFamily: Fonts.Regular, flex: 1 },
    stepLabelDone: { color: Colors.textSecondary },
    stepLabelActive: { color: Colors.textPrimary, fontFamily: Fonts.SemiBold },
    stepLabelPending: { color: Colors.textMuted },

    footerNote: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      textAlign: 'center',
      lineHeight: rs.font(18),
    },
  });
