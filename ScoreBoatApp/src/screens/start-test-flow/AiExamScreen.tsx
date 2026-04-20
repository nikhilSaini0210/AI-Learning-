import {
  Animated,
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
import { ErrorState, Navbar } from '../../components/ui';
import { universalStyles } from '../../styles';
import { AppColors, Fonts } from '../../constants';
import {
  ArrowRightThin,
  BookmarkIcon,
  TimerIcon,
  TrophyIcon,
} from '../../assets/icons';
import { formatTimer, getApiError, replace, rs, safePop } from '../../utils';
import { generateKeyId, OPTION_LETTERS } from './constants';
import {
  GeneratingScreen,
  OptionRow,
  ProgressBar,
} from '../../components/start-exam-flow';
import { AIExamRoutePros, routes } from '../../navigation';
import { useRoute } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import {
  useFeedbackModal,
  useQuestions,
  useTheme,
  useToast,
} from '../../hooks';
import { AnswerState, BookMark } from './interface';
import { AttemptPayload, bookmarkApi, examApi, GenQPayload } from '../../api';
import { useBackPress } from '../../hooks';

const ALERT_TIME = 300;

const AiExamScreen: FC = () => {
  const route = useRoute<AIExamRoutePros>();
  const { subject, exam, topic, totalQuestions, examId } = route.params;
  const {
    questionData,
    generateAIQuestions,
    loading: initialLoading,
    genStep,
    genProgress,
    error,
  } = useQuestions();
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { toast } = useToast();
  const { feedbackModal } = useFeedbackModal();
  const questions = useMemo(() => {
    return questionData?.questions ?? [];
  }, [questionData]);
  const [countdown, setCountdown] = useState(totalQuestions * 60);
  const [answers, setAnswers] = useState<AnswerState[]>(
    Array.from({ length: totalQuestions }, () => ({
      selected: null,
      revealed: false,
    })),
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [nextLoading, setNextLoading] = useState(false);
  const [bookmarkIdx, setBookmarkIdx] = useState<BookMark[]>([]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const questionStartTime = useRef(Date.now());
  const hasSubmitted = useRef(false);

  const cardAnim = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.spring(cardAnim, {
      toValue: 1,
      friction: 8,
      tension: 65,
      useNativeDriver: true,
    });

    animated.start();

    return () => animated.stop();
  }, [cardAnim]);

  const startCountdown = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setCountdown(totalQuestions * 60);
    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [totalQuestions]);

  useEffect(() => {
    startCountdown();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startCountdown]);

  useEffect(() => {
    questionStartTime.current = Date.now();
  }, [currentIdx]);

  const handleSelect = useCallback(
    (optIdx: number) => {
      setAnswers(prev => {
        if (prev[currentIdx]?.revealed) return prev;
        const next = [...prev];
        next[currentIdx] = { ...next[currentIdx], selected: optIdx };
        return next;
      });
    },
    [currentIdx],
  );

  const generateQuestions = useCallback(
    async (pay: GenQPayload) => {
      if (questions.length === totalQuestions) return;
      await generateAIQuestions(pay);
    },
    [generateAIQuestions, questions.length, totalQuestions],
  );

  const current = useMemo(() => {
    return questions[currentIdx];
  }, [questions, currentIdx]);

  const currentAns = useMemo(() => {
    return answers[currentIdx];
  }, [answers, currentIdx]);

  const score = useMemo(() => {
    return answers.filter((a, i) => {
      if (!a) return false;

      return a.selected === questions[i]?.correctAnswer;
    }).length;
  }, [answers, questions]);

  const isBookMarkAdded = useMemo(() => {
    const keyId = generateKeyId(currentIdx, 'question');

    return bookmarkIdx.some(it => it.currentKeyId === keyId);
  }, [bookmarkIdx, currentIdx]);

  const handleBookmark = useCallback(async () => {
    const keyId = generateKeyId(currentIdx, 'question');

    const existsItem = bookmarkIdx.find(item => item.currentKeyId === keyId);

    setBookmarkIdx(prev => {
      if (existsItem) {
        return prev.filter(item => item.currentKeyId !== keyId);
      }

      return [
        ...prev,
        {
          _id: 'temp',
          currentKeyId: keyId,
        },
      ];
    });

    try {
      if (existsItem) {
        await bookmarkApi.delete(existsItem._id);
      } else {
        const r = await bookmarkApi.add({
          bookmarkType: 'question',
          question: current,
        });

        if (r.data.success) {
          const res = r.data.data as { _id: string };
          setBookmarkIdx(prev =>
            prev.map(item =>
              item.currentKeyId === keyId && item._id === 'temp'
                ? { ...item, _id: res._id }
                : item,
            ),
          );
        }
      }
    } catch (err) {
      setBookmarkIdx(prev => {
        if (existsItem) {
          return [...prev, existsItem];
        }
        return prev.filter(item => item.currentKeyId !== keyId);
      });

      const errCon = getApiError(err);

      const msg = errCon
        ? errCon.userMessage
        : existsItem
        ? 'Failed to remove bookmark'
        : 'Failed to add bookmark';

      toast.error(msg);
    }
  }, [currentIdx, bookmarkIdx, current, toast]);

  const navigateTo = useCallback(
    async (dir: 1 | -1 | 2) => {
      const t = currentIdx + 1;
      if (dir === 2 || t === totalQuestions) {
        replace(routes.ExamResult, {
          examId,
          mode: 'take_exam',
          exam,
          subject,
          score,
          total: totalQuestions,
          questions,
          answers,
        });
        return;
      }
      const next = currentIdx + dir;
      if (next < 0 || next > questions.length) {
        if (questions.length < totalQuestions && dir === 1) {
          const remaining = totalQuestions - questions.length;
          const payload: GenQPayload = {
            exam,
            subject,
            topic,
            batchSize: Math.min(5, remaining),
            isNewContext: false,
          };
          await generateQuestions(payload);
        }
        return;
      }
      setCurrentIdx(next);
      cardAnim.setValue(0);
      Animated.spring(cardAnim, {
        toValue: 1,
        friction: 8,
        tension: 65,
        useNativeDriver: true,
      }).start();
      if (dir === 1 && next % 3 === 0 && questions.length < totalQuestions) {
        const remaining = totalQuestions - questions.length;

        const payload: GenQPayload = {
          exam,
          subject,
          topic,
          batchSize: Math.min(5, remaining),
          isNewContext: false,
        };
        await generateQuestions(payload);
      }
    },
    [
      currentIdx,
      totalQuestions,
      cardAnim,
      questions,
      examId,
      exam,
      subject,
      score,
      answers,
      topic,
      generateQuestions,
    ],
  );

  const createPayload = useCallback(() => {
    if (examId && questionData) {
      const timeTaken = Math.floor(
        (Date.now() - questionStartTime.current) / 1000,
      );

      const payload: AttemptPayload = {
        question: current,
        userAnswer: currentAns?.selected,
        userTimeTaken: timeTaken,
      };
      return payload;
    }

    return null;
  }, [current, currentAns?.selected, examId, questionData]);

  const handleNext = useCallback(async () => {
    const payload = createPayload();
    if (payload && examId) {
      setNextLoading(true);
      try {
        const r = await examApi.updateAttempt(examId, payload);
        if (r.data.success) {
          navigateTo(1);
        }
      } catch (err) {
        const errCon = getApiError(err);
        const mess = errCon
          ? errCon.userMessage
          : 'Unable to get next question';
        toast.error(mess);
      } finally {
        setNextLoading(false);
      }
    }
  }, [createPayload, examId, navigateTo, toast]);

  const handleSubmit = useCallback(
    async (isBack?: boolean) => {
      const payload = createPayload();
      if (examId && payload) {
        setNextLoading(true);
        try {
          const r = await examApi.submitExam(examId, payload);
          if (r.data.success) {
            if (isBack) {
              safePop(2);
            } else {
              navigateTo(2);
              toast.success(r.data.message ?? 'Exam submitted successfully.');
            }
          }
        } catch (err) {
          const errCon = getApiError(err);
          const mess = errCon
            ? errCon.userMessage
            : 'Unable to submit question. Please try again.';
          if (!isBack) {
            toast.error(mess);
          }
          safePop(2);
        } finally {
          setNextLoading(false);
        }
      }
    },
    [createPayload, examId, navigateTo, toast],
  );

  const handleBack = useCallback(() => {
    feedbackModal.warning({
      heading: 'Leave Exam?',
      subheading:
        'If you leave now, your answers may be lost and the exam could be submitted automatically.',
      actionLabel: 'Leave',
      onAction: () => handleSubmit(true),
      secondaryLabel: 'Cancel',
    });
    return true;
  }, [feedbackModal, handleSubmit]);

  useBackPress({ handler: handleBack });

  useEffect(() => {
    if (countdown === 0 && !hasSubmitted.current) {
      hasSubmitted.current = true;
      handleSubmit(false);
    }
  }, [handleSubmit, countdown]);

  const g = useCallback(async () => {
    const payload: GenQPayload = {
      exam,
      subject,
      topic,
      batchSize: 5,
      isNewContext: true,
    };
    await generateQuestions(payload);
  }, [exam, generateQuestions, subject, topic]);

  if (initialLoading) {
    return (
      <SimpleLayout isScrollable={false}>
        <GeneratingScreen
          type="take_exam"
          step={genStep}
          progress={genProgress}
        />
      </SimpleLayout>
    );
  }

  if (error) {
    return (
      <SimpleLayout isScrollable={false}>
        <ErrorState
          message="Generation Failed"
          submessage={error}
          onPress={g}
          btnLabel="Try Again"
        />
      </SimpleLayout>
    );
  }

  const getOptionState = (
    optIdx: number,
  ): 'idle' | 'selected' | 'correct' | 'wrong' => {
    if (!currentAns?.revealed)
      return currentAns?.selected === optIdx ? 'selected' : 'idle';
    if (optIdx === current?.correctAnswer) return 'correct';
    if (optIdx === currentAns?.selected && optIdx !== current?.correctAnswer)
      return 'wrong';
    return 'idle';
  };

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isEmpty={true}
        isBack={false}
        style={universalStyles.navbar}
        title={'AI Exam'}
        isInnerActive={true}
        innerStyle={{
          borderColor: Colors.exam + 44,
          backgroundColor: Colors.exam + 14,
        }}
        textStyle={[
          universalStyles.navBerText,
          { color: Colors.exam, fontSize: rs.font(12) },
        ]}
        icon={<TrophyIcon c={Colors.exam} s={rs.font(13)} />}
        children={
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleBookmark}
            style={[
              styles.diffBadge,
              {
                backgroundColor: isBookMarkAdded
                  ? Colors.error + 14
                  : Colors.textMuted + 14,
                borderColor: isBookMarkAdded
                  ? Colors.error + 44
                  : Colors.textMuted + 44,
              },
            ]}
          >
            <BookmarkIcon
              s={rs.font(18)}
              c={isBookMarkAdded ? Colors.error : Colors.textMuted}
            />
          </TouchableOpacity>
        }
      />

      <View style={styles.progressStrip}>
        <View style={styles.progressLabels}>
          <Text style={styles.progressText}>
            Q {currentIdx + 1} of {totalQuestions}
          </Text>
          <View style={styles.timerCon}>
            <TimerIcon
              c={countdown < ALERT_TIME ? Colors.error : Colors.textMuted}
              s={rs.font(11)}
            />
            <Text
              style={[
                styles.progressText,
                {
                  color:
                    countdown < ALERT_TIME ? Colors.error : Colors.textMuted,
                },
              ]}
            >
              {formatTimer(countdown)}
            </Text>
          </View>
        </View>
        <ProgressBar
          isType="Exam"
          done={currentIdx + 1}
          total={totalQuestions}
          style={universalStyles.paddingHorizontal}
        />
      </View>

      <ScrollView
        style={universalStyles.flex}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.card,
            {
              opacity: cardAnim,
              transform: [
                {
                  translateY: cardAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [rs.verticalScale(20), 0],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={Colors.gradientGoldHighlight}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cardTopLine}
          />

          <View style={styles.subjectRow}>
            <View style={styles.subjectPill}>
              <Text style={styles.subjectText}>{current?.subject}</Text>
            </View>
          </View>
          <Text style={styles.question}>{current?.question}</Text>

          <View style={styles.options}>
            {current?.options.map((opt, i) => (
              <OptionRow
                key={i}
                letter={OPTION_LETTERS[i]}
                text={opt}
                state={getOptionState(i)}
                onPress={() => handleSelect(i)}
                disabled={currentAns?.revealed ?? false}
                flashAnim={flashAnim}
                accentColor={Colors.exam}
              />
            ))}
          </View>
        </Animated.View>
        <View style={{ height: rs.verticalScale(24) }} />
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity
          onPress={() =>
            currentIdx === totalQuestions - 1
              ? handleSubmit(false)
              : handleNext()
          }
          style={styles.navBtn}
          activeOpacity={0.75}
          disabled={nextLoading}
        >
          {nextLoading ? (
            <Text style={styles.navLabel}>Loading...</Text>
          ) : (
            <>
              <Text style={styles.navLabel}>
                {currentIdx === totalQuestions - 1 ? 'Finish' : 'Next'}
              </Text>
              <ArrowRightThin
                styles={styles.navIcon}
                s={rs.font(16)}
                c={Colors.exam}
              />
            </>
          )}
        </TouchableOpacity>
      </View>
    </SimpleLayout>
  );
};

export default AiExamScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    diffBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(8),
      borderRadius: rs.scale(20),
    },
    progressStrip: {
      paddingVertical: rs.verticalScale(20),
    },
    progressLabels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: rs.verticalScale(5),
      paddingHorizontal: rs.wp(2),
    },
    timerCon: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.scale(5),
    },
    progressText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    scroll: { paddingHorizontal: rs.wp(2), paddingTop: rs.verticalScale(4) },
    card: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(20),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.18,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 6,
      paddingBottom: rs.scale(18),
    },
    cardTopLine: { height: rs.verticalScale(2) },
    subjectRow: {
      paddingHorizontal: rs.scale(18),
      paddingTop: rs.verticalScale(14),
      marginBottom: rs.verticalScale(12),
    },
    subjectPill: {
      alignSelf: 'flex-start',
      backgroundColor: Colors.goldBg,
      borderRadius: rs.scale(8),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(3),
    },
    subjectText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Bold,
      color: Colors.exam,
    },
    question: {
      fontSize: rs.font(15.5),
      fontFamily: Fonts.SemiBold,
      color: Colors.textPrimary,
      lineHeight: rs.font(24),
      paddingHorizontal: rs.scale(18),
      marginBottom: rs.verticalScale(18),
    },
    options: { paddingHorizontal: rs.scale(14) },
    bottomNav: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingVertical: rs.verticalScale(12),
      paddingHorizontal: rs.wp(2),
      borderTopWidth: 1,
      borderTopColor: Colors.tabBorder,
      backgroundColor: Colors.bgDeep,
    },
    navBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(4),
      paddingVertical: rs.verticalScale(8),
      paddingHorizontal: rs.scale(4),
    },
    navIcon: {
      marginBottom: rs.verticalScale(2),
    },
    navBtnDisabled: { opacity: 0.3 },
    navLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      color: Colors.exam,
    },
    centred: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: rs.wp(8),
    },
    errorTitle: {
      fontSize: rs.font(18),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(6),
    },
    errorSub: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      textAlign: 'center',
      lineHeight: rs.font(20),
      marginBottom: rs.verticalScale(22),
    },
    retryBtn: { borderRadius: rs.moderateScale(14), overflow: 'hidden' },
    retryGrad: {
      paddingHorizontal: rs.scale(32),
      height: rs.verticalScale(50),
      alignItems: 'center',
      justifyContent: 'center',
    },
    retryText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.white,
    },
  });
