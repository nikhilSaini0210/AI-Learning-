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
import { generateKeyId, OPTION_LETTERS } from './constants';
import { AnswerState, BookMark } from './interface';
import { SimpleLayout } from '../../components/layout';
import { ErrorState, Navbar } from '../../components/ui';
import { universalStyles } from '../../styles';
import { AppColors, Fonts } from '../../constants';
import { getApiError, replace, rs } from '../../utils';
import {
  ArrowLeftThin,
  ArrowRightThin,
  BookmarkIcon,
  CheckIcon,
  ClipBoardIcon,
} from '../../assets/icons';
import {
  ExplanationPanel,
  FlashCardSheet,
  GeneratingScreen,
  OptionRow,
  ProgressBar,
} from '../../components/start-exam-flow';
import LinearGradient from 'react-native-linear-gradient';
import { safePop } from '../../utils';
import { useQuestions, useTheme, useToast } from '../../hooks';
import { useRoute } from '@react-navigation/native';
import { MockTestRoutePros, routes } from '../../navigation';
import { bookmarkApi, GenQPayload } from '../../api';
import { useBackPress } from '../../hooks';
import { useMockFlashcards } from '../../hooks/AI/useMockFlashcards';

const MockTestScreen: FC = () => {
  const route = useRoute<MockTestRoutePros>();
  const { subject, exam, topic, totalQuestions } = route.params;
  const {
    questionData,
    generateAIQuestions,
    loading: initialLoading,
    genStep,
    genProgress,
    error,
    reset: resetQuestions,
  } = useQuestions();

  const {
    loading: flashLoading,
    error: flashError,
    flashcards,
    reset: resetFlashcards,
    getFlashcards,
  } = useMockFlashcards();

  const { toast } = useToast();
  const questions = useMemo(() => {
    return questionData?.questions ?? [];
  }, [questionData]);
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const [currectFlashIdx, setCurrentFlashIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerState[]>(
    Array.from({ length: totalQuestions }, () => ({
      selected: null,
      revealed: false,
    })),
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showFlash, setShowFlash] = useState(false);
  const [bookmarkIdx, setBookmarkIdx] = useState<BookMark[]>([]);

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

  const handleCheck = useCallback(() => {
    const ans = answers[currentIdx];
    if (ans.selected === null) return;
    setAnswers(prev => {
      const next = [...prev];
      next[currentIdx] = { ...next[currentIdx], revealed: true };
      return next;
    });
    Animated.sequence([
      Animated.timing(flashAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }),
      Animated.timing(flashAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }),
    ]).start();
  }, [answers, currentIdx, flashAnim]);

  const handleBack = useCallback(() => {
    safePop(2);
    return true;
  }, []);

  useBackPress({ handler: handleBack });

  const current = useMemo(() => {
    return questions[currentIdx];
  }, [questions, currentIdx]);
  const currentAns = useMemo(() => {
    return answers[currentIdx];
  }, [answers, currentIdx]);
  const answeredCount = useMemo(() => {
    return answers.filter(a => {
      if (!a) return false;
      return a.revealed;
    }).length;
  }, [answers]);
  const score = useMemo(() => {
    return answers.filter((a, i) => {
      if (!a) return false;
      return a.revealed && a.selected === questions[i]?.correctAnswer;
    }).length;
  }, [answers, questions]);

  const isBookMarkAdded = useMemo(() => {
    const keyId = generateKeyId(currentIdx, 'question');

    return bookmarkIdx.some(it => it.currentKeyId === keyId);
  }, [bookmarkIdx, currentIdx]);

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

  const navigate = useCallback(
    async (dir: 1 | -1) => {
      const next = currentIdx + dir;
      if (next === totalQuestions) {
        replace(routes.ExamResult, {
          questions,
          answers,
          score,
          total: totalQuestions,
          exam,
          subject,
          mode: 'prep_test',
        });
        return;
      }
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
      answers,
      score,
      exam,
      subject,
      topic,
      generateQuestions,
    ],
  );

  const g = useCallback(async () => {
    resetQuestions();
    const payload: GenQPayload = {
      exam,
      subject,
      topic,
      batchSize: 5,
      isNewContext: true,
    };
    await generateQuestions(payload);
  }, [exam, generateQuestions, resetQuestions, subject, topic]);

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

  const handleShowFlash = useCallback(async () => {
    setShowFlash(true);
    if (currentIdx === currectFlashIdx) {
      return;
    }
    const keywords = current?.keywords ?? [];
    if (keywords.length === 0) {
      toast.info('No keywords available for this question');
      return;
    }
    resetFlashcards();
    await getFlashcards({ exam, subject, keywords });
    setCurrentFlashIdx(currentIdx);
    
  }, [
    currectFlashIdx,
    current?.keywords,
    currentIdx,
    exam,
    getFlashcards,
    resetFlashcards,
    subject,
    toast,
  ]);

  if (initialLoading) {
    return (
      <SimpleLayout isScrollable={false}>
        <GeneratingScreen
          type="prep_test"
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

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isBack={true}
        onGotoBack={() => safePop(2)}
        style={universalStyles.navbar}
        title={'Mock Test'}
        isInnerActive={true}
        innerStyle={{
          borderColor: Colors.mock + 44,
          backgroundColor: Colors.mock + 14,
        }}
        textStyle={[
          universalStyles.navBerText,
          { color: Colors.mock, fontSize: rs.font(12) },
        ]}
        icon={<ClipBoardIcon c={Colors.mock} s={rs.font(13)} />}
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
          <Text style={styles.progressText}>
            {answeredCount} answered · {score} correct
          </Text>
        </View>
        <ProgressBar
          isType="Mock"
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
            colors={['transparent', Colors.mock, 'transparent']}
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
                accentColor={Colors.mock}
              />
            ))}
          </View>

          {!currentAns?.revealed && (
            <TouchableOpacity
              onPress={handleCheck}
              disabled={currentAns?.selected === null}
              activeOpacity={0.85}
              style={styles.checkWrap}
            >
              <LinearGradient
                colors={
                  currentAns?.selected !== null
                    ? [Colors.mock, Colors.mock + 'CC']
                    : Colors.gradientDisabled
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.checkBtn}
              >
                <CheckIcon
                  c={
                    currentAns?.selected === null
                      ? Colors.textMuted
                      : Colors.white
                  }
                  s={rs.font(15)}
                />
                <Text
                  style={[
                    styles.checkText,
                    currentAns?.selected === null && {
                      color: Colors.textMuted,
                    },
                  ]}
                >
                  Check Answer
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          )}

          <ExplanationPanel
            text={current?.explanation ?? ''}
            keywords={current?.keywords ?? []}
            visible={currentAns?.revealed ?? false}
            onShowFlashCards={handleShowFlash}
            accentColor={Colors.mock}
          />
        </Animated.View>
        <View style={{ height: rs.verticalScale(24) }} />
      </ScrollView>

      <View style={styles.bottomNav}>
        <View>
          <TouchableOpacity
            onPress={() => navigate(-1)}
            disabled={currentIdx === 0}
            style={[styles.navBtn, currentIdx === 0 && styles.navBtnDisabled]}
            activeOpacity={0.75}
          >
            <ArrowLeftThin
              styles={styles.navIcon}
              s={rs.font(16)}
              c={Colors.mock}
            />
            <Text style={styles.navLabel}>Prev</Text>
          </TouchableOpacity>
        </View>

        <View>
          <TouchableOpacity
            onPress={() => navigate(1)}
            style={styles.navBtn}
            activeOpacity={0.75}
          >
            <Text style={styles.navLabel}>
              {currentIdx === totalQuestions - 1 ? 'Finish' : 'Next'}
            </Text>
            <ArrowRightThin
              styles={styles.navIcon}
              s={rs.font(16)}
              c={Colors.mock}
            />
          </TouchableOpacity>
        </View>
      </View>

      <FlashCardSheet
        visible={showFlash}
        cards={flashcards}
        onClose={() => setShowFlash(false)}
        loading={flashLoading}
        error={flashError}
      />
    </SimpleLayout>
  );
};

export default MockTestScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    diffBadge: {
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
    progressText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    scroll: {
      paddingHorizontal: rs.wp(2),
      paddingVertical: rs.verticalScale(4),
    },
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
      backgroundColor: Colors.mock + 14,
      borderRadius: rs.scale(8),
      borderWidth: 1,
      borderColor: Colors.mock + 44,
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(3),
    },
    subjectText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Bold,
      color: Colors.mock,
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
    checkWrap: {
      paddingHorizontal: rs.scale(14),
      marginTop: rs.verticalScale(4),
    },
    checkBtn: {
      height: rs.verticalScale(52),
      borderRadius: rs.moderateScale(14),
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: rs.scale(5),
    },
    checkText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.white,
    },
    bottomNav: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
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

    navBtnDisabled: { opacity: 0.3 },
    navLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      color: Colors.mock,
    },
    navIcon: {
      marginBottom: rs.verticalScale(2),
    },
    dots: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(5),
      paddingHorizontal: rs.scale(8),
    },
    dot: { height: rs.scale(7), borderRadius: rs.scale(4) },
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
