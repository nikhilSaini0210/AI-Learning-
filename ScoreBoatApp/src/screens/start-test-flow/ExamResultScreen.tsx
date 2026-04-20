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
import { SimpleLayout } from '../../components/layout';
import {
  EmptyView,
  ErrorState,
  Navbar,
  ScoreBoatLoader,
} from '../../components/ui';
import { universalStyles } from '../../styles';
import { AppColors, Fonts } from '../../constants';
import { getApiError, replace, rs, safePop } from '../../utils';
import { TrophyIcon } from '../../assets/icons';
import { useBackPress, useTheme } from '../../hooks';
import {
  DiffBar,
  DIFFICULTY_CFG,
  ReviewRow,
  SectionCard,
  StatCell,
} from '../../components/start-exam-flow';
import LinearGradient from 'react-native-linear-gradient';
import { useRoute } from '@react-navigation/native';
import { ExamResultRoutePros, routes } from '../../navigation';
import { Difficulty, examApi } from '../../api';
import { ScoreRing } from '../../components/leaderboard';
import { ExamResult } from './interface';
import { getGradeConfig } from './helper';

const ExamResultScreen: FC = () => {
  const route = useRoute<ExamResultRoutePros>();
  const { questions, answers, total, score, exam, subject, mode, examId } =
    route?.params;
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState('');
  const [examResult, setExamResult] = useState<ExamResult | null>(null);
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const themeColor = mode === 'take_exam' ? Colors.exam : Colors.mock;

  const GRADE_CONFIG = getGradeConfig(Colors);

  const getGrade = useCallback(
    (pct: number) => {
      return (
        GRADE_CONFIG.find(g => pct >= g.min) ??
        GRADE_CONFIG[GRADE_CONFIG.length - 1]
      );
    },
    [GRADE_CONFIG],
  );

  const {
    pct,
    incorrect,
    skipped,
    grade,
    diffStats,
    c_Total,
    c_ExamType,
    c_Score,
    c_questions,
    c_answers,
  } = useMemo(() => {
    const safeTotal = examResult ? examResult?.totalQuestions : total ?? 0;
    const safeScore = examResult ? examResult?.correct : score ?? 0;
    const safeMode = examResult ? examResult.mode : mode ?? 'prep_test';
    const safeExamType = safeMode === 'prep_test' ? 'Mock Test' : 'AI Exam';
    const safeAnswers = answers ?? [];
    const safeQuestions = examResult ? examResult?.questions : questions ?? [];

    const computedPct = examResult
      ? examResult.scorePercentage
      : safeTotal > 0
      ? Math.round((safeScore / safeTotal) * 100)
      : 0;

    let computedIncorrect = 0;
    let computedSkipped = 0;

    if (examResult) {
      computedIncorrect = examResult?.incorrect;
      computedSkipped =
        examResult?.totalQuestions - examResult?.attemptedQuestions;
    } else {
      for (let i = 0; i < safeAnswers.length; i++) {
        const a = safeAnswers[i];

        if (!a || !a.revealed || a.selected === null) {
          computedSkipped++;
          continue;
        }

        if (a.selected !== safeQuestions[i]?.correctAnswer) {
          computedIncorrect++;
        }
      }
    }

    const computedGrade = getGrade(computedPct);

    const comDiffStats = (['easy', 'medium', 'hard'] as Difficulty[]).map(d => {
      const dQs = safeQuestions.filter(q => q.difficulty === d);
      const dCorrect = dQs.filter((q, _) => {
        const idx = safeQuestions.indexOf(q);
        if (examResult) {
          return q.correctAnswer === q?.userAnswer;
        }
        return safeAnswers[idx]?.selected === q.correctAnswer;
      }).length;
      return { diff: d, total: dQs.length, correct: dCorrect };
    });

    return {
      pct: computedPct,
      incorrect: computedIncorrect,
      skipped: computedSkipped,
      grade: computedGrade,
      diffStats: comDiffStats,
      c_Total: safeTotal,
      c_ExamType: safeExamType,
      c_Score: safeScore,
      c_questions: safeQuestions,
      c_answers: safeAnswers,
    };
  }, [examResult, total, score, mode, answers, questions, getGrade]);

  const heroAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const sectAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.stagger(80, [
      Animated.spring(heroAnim, {
        toValue: 1,
        friction: 7,
        tension: 55,
        useNativeDriver: true,
      }),
      Animated.timing(statsAnim, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(sectAnim, {
        toValue: 1,
        duration: 340,
        delay: 100,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animated.start();

    return () => animated.stop();
  }, [heroAnim, sectAnim, statsAnim]);

  const fetchResult = useCallback(async (id: string) => {
    try {
      setLoading(true);
      const r = await examApi.getResultById(id);
      if (r.data.success) {
        const res = r.data.data as ExamResult;
        setExamResult(res);
      }
    } catch (err) {
      const errCon = getApiError(err);
      const msg = errCon ? errCon.userMessage : 'No result found.';
      setErrMsg(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (examId) {
      fetchResult(examId);
    } else {
      setLoading(false);
    }
  }, [examId, fetchResult]);

  const handleRetry = useCallback(() => {
    const s = subject || examResult?.subject;
    if (s) {
      replace(routes.ExamInstruction, { mode, subject: s });
    }
  }, [examResult?.subject, mode, subject]);

  const handleHub = useCallback(() => {
    safePop(2);
  }, []);

  const handleBack = useCallback(() => {
    safePop(2);

    return true;
  }, []);

  useBackPress({ handler: handleBack });

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isBack={true}
        onGotoBack={() => safePop(2)}
        style={universalStyles.navbar}
        title={'Result'}
        isInnerActive={true}
        innerStyle={{
          borderColor: Colors.gold + 44,
          backgroundColor: Colors.gold + 14,
        }}
        textStyle={[
          universalStyles.navBerText,
          { color: Colors.gold, fontSize: rs.font(12) },
        ]}
        icon={<TrophyIcon c={Colors.gold} s={rs.font(13)} />}
        children={<EmptyView />}
      />

      {loading ? (
        <View style={universalStyles.loaderContainer}>
          <ScoreBoatLoader />
        </View>
      ) : errMsg ? (
        <View style={universalStyles.loaderContainer}>
          <ErrorState
            message={errMsg}
            onPress={() => safePop(2)}
            btnLabel="Go Back"
          />
        </View>
      ) : (
        <>
          <ScrollView
            style={universalStyles.flex}
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              style={[
                styles.heroWrap,
                {
                  opacity: heroAnim,
                  transform: [
                    {
                      scale: heroAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.88, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <SectionCard style={styles.heroCard}>
                <LinearGradient
                  colors={[
                    grade.color + '28',
                    grade.color + '08',
                    'transparent',
                  ]}
                  style={styles.heroGradTop}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  pointerEvents="none"
                />

                <View
                  style={[
                    styles.gradeBadge,
                    {
                      backgroundColor: grade.color + '18',
                      borderColor: grade.color + '44',
                    },
                  ]}
                >
                  {grade.emoji}
                  <Text style={[styles.gradeLabel, { color: grade.color }]}>
                    {grade.label}
                  </Text>
                </View>

                <View style={styles.ringWrap}>
                  <ScoreRing
                    percentage={pct}
                    color={grade.color}
                    enterAnim={heroAnim}
                  />
                </View>

                <Text style={styles.heroExam}>
                  {exam} · {subject}
                </Text>
                <View style={universalStyles.iconTextCon}>
                  <TrophyIcon
                    c={themeColor}
                    s={rs.font(12)}
                    styles={{ marginBottom: rs.verticalScale(16) }}
                  />
                  <Text style={styles.heroMode}>
                    {c_ExamType} · {c_Total} Questions
                  </Text>
                </View>

                <LinearGradient
                  colors={['transparent', grade.color, 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.heroHairline}
                />

                <Text style={[styles.heroMsg, { color: grade.color }]}>
                  {pct >= 90
                    ? 'Perfect! You nailed it! 🔥'
                    : pct >= 75
                    ? 'Great job! Keep it up!'
                    : pct >= 60
                    ? 'Good effort! Review the mistakes.'
                    : pct >= 40
                    ? "Keep practising — you're improving!"
                    : "Don't give up! Review and try again."}
                </Text>
              </SectionCard>
            </Animated.View>

            <Animated.View
              style={{
                opacity: statsAnim,
                transform: [
                  {
                    translateY: statsAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [rs.verticalScale(18), 0],
                    }),
                  },
                ],
              }}
            >
              <SectionCard>
                <View style={styles.statsRow}>
                  {[
                    { value: c_Score, label: 'Correct', color: Colors.success },
                    {
                      value: incorrect,
                      label: 'Incorrect',
                      color: Colors.error,
                    },
                    {
                      value: skipped,
                      label: 'Skipped',
                      color: Colors.textMuted,
                    },
                    { value: pct, label: 'Accuracy %', color: grade.color },
                  ].map((s, i) => (
                    <React.Fragment key={s.label}>
                      <StatCell {...s} delay={i * 80} />
                      {i < 3 && <View style={styles.statDivider} />}
                    </React.Fragment>
                  ))}
                </View>
              </SectionCard>
            </Animated.View>

            <Animated.View
              style={{
                opacity: sectAnim,
                transform: [
                  {
                    translateY: sectAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [rs.verticalScale(14), 0],
                    }),
                  },
                ],
              }}
            >
              <SectionCard>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionDot}>◆</Text>
                  <Text style={styles.sectionTitle}>Difficulty Breakdown</Text>
                </View>
                {diffStats.map((d, i) => (
                  <DiffBar
                    key={d.diff}
                    label={DIFFICULTY_CFG[d.diff].label}
                    correct={d.correct}
                    total={d.total}
                    color={DIFFICULTY_CFG[d.diff].color}
                    delay={i * 120}
                  />
                ))}
              </SectionCard>
            </Animated.View>

            <Animated.View
              style={{
                opacity: sectAnim,
                transform: [
                  {
                    translateY: sectAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [rs.verticalScale(14), 0],
                    }),
                  },
                ],
              }}
            >
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionDot}>◆</Text>
                <Text style={styles.sectionTitle}>Question Review</Text>
                <Text style={styles.sectionSub}>Tap any row to expand</Text>
              </View>
              {(c_questions ?? []).map((q, i) => (
                <ReviewRow
                  key={i}
                  index={i}
                  q={q}
                  selected={
                    examResult
                      ? q?.userAnswer ?? null
                      : c_answers[i]?.selected ?? null
                  }
                  delay={i * 50}
                />
              ))}
            </Animated.View>

            <View style={{ height: rs.verticalScale(120) }} />
          </ScrollView>

          <LinearGradient
            colors={Colors.gradientBg}
            style={styles.actionsFade}
            pointerEvents="none"
          />

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={handleRetry}
              style={styles.retryBtn}
              activeOpacity={0.85}
            >
              <View style={styles.retryInner}>
                <Text style={styles.retryText}>↺ Retry</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleHub}
              activeOpacity={0.85}
              style={styles.hubBtnWrap}
            >
              <LinearGradient
                colors={[themeColor, themeColor + 'CC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.hubBtn}
              >
                <Text style={styles.hubText}>Back to Hub →</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SimpleLayout>
  );
};

export default ExamResultScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    scroll: {
      paddingHorizontal: rs.wp(2),
      paddingTop: rs.verticalScale(52),
    },

    heroWrap: { marginBottom: rs.verticalScale(14) },
    heroCard: {
      overflow: 'hidden',
      alignItems: 'center',
      position: 'relative',
      paddingTop: rs.verticalScale(10),
    },
    heroGradTop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: rs.verticalScale(120),
    },
    gradeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(6),
      borderRadius: rs.scale(20),
      borderWidth: 1,
      marginBottom: rs.verticalScale(16),
    },
    gradeEmoji: { fontSize: rs.font(16) },
    gradeLabel: { fontSize: rs.font(13), fontFamily: Fonts.Bold },
    ringWrap: { marginBottom: rs.verticalScale(16) },
    heroExam: {
      fontSize: rs.font(14),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
      marginBottom: rs.verticalScale(3),
    },
    heroMode: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(16),
    },
    heroHairline: {
      height: rs.verticalScale(1),
      width: '100%',
      marginBottom: rs.verticalScale(14),
    },
    heroMsg: {
      fontSize: rs.font(14),
      fontFamily: Fonts.SemiBold,
      textAlign: 'center',
      marginBottom: rs.verticalScale(4),
    },

    statsRow: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    statDivider: {
      width: rs.scale(1),
      backgroundColor: Colors.tabBorder,
    },

    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(7),
      marginBottom: rs.verticalScale(14),
    },
    sectionDot: {
      fontSize: rs.font(8),
      color: Colors.mock,
    },
    sectionTitle: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      flex: 1,
    },
    sectionSub: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },

    actionsFade: {
      height: rs.verticalScale(32),
    },
    actions: {
      flexDirection: 'row',
      gap: rs.scale(12),
      paddingHorizontal: rs.wp(2),
      paddingBottom: rs.verticalScale(28),
      paddingTop: rs.verticalScale(4),
      backgroundColor: Colors.bgDeep,
    },
    retryBtn: { flex: 1 },
    retryInner: {
      height: rs.verticalScale(54),
      borderRadius: rs.moderateScale(14),
      backgroundColor: Colors.bgCard,
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    retryText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.textSecondary,
    },
    hubBtnWrap: { flex: 2 },
    hubBtn: {
      height: rs.verticalScale(54),
      borderRadius: rs.moderateScale(14),
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: Colors.mock,
      shadowOpacity: 0.4,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
      elevation: 6,
    },
    hubText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.white,
    },
  });
