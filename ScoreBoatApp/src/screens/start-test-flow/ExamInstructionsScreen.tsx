import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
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
import { useAuth, useQuestions, useTheme, useToast } from '../../hooks';
import { useRoute } from '@react-navigation/native';
import { ExamInstructionRoutePros, routes } from '../../navigation';
import { SimpleLayout } from '../../components/layout';
import { EmptyView, Navbar } from '../../components/ui';
import { universalStyles } from '../../styles';
import { ERRORS, getApiError, replace, rs } from '../../utils';
import { ClipBoardIcon, TrophyIcon } from '../../assets/icons';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import {
  InstructionRow,
  LengthSelector,
  StartExamButton,
} from '../../components/start-exam-flow';
import { examApi, GenQPayload, StartExamPayload, userApi } from '../../api';
import { LoadingModal } from '../../components/modal';
import { getModeConfig } from './helper';

const ExamInstructionsScreen: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const route = useRoute<ExamInstructionRoutePros>();
  const { subject, mode } = route?.params;
  const { user, subscription } = useAuth();
  const { toast } = useToast();
  const questionFormats = subscription?.questionFormats ?? [];
  const qft =
    questionFormats.length === 1
      ? questionFormats[0]
      : questionFormats[Math.floor(questionFormats.length / 2)];
  const [selectedQ, setSelectedQ] = useState(qft);
  const [startLoading, setStartLoading] = useState(false);
  const { generateAIQuestions, reset } = useQuestions();

  const MODE_CONFIG = getModeConfig(Colors);

  const cfg = MODE_CONFIG[mode === 'prep_test' ? 'prep_test' : 'take_exam'];

  const cardAnim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.stagger(60, [
      Animated.spring(cardAnim, {
        toValue: 1,
        friction: 8,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(ctaAnim, {
        toValue: 1,
        duration: 300,
        delay: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animated.start();

    return () => animated.stop();
  }, [cardAnim, ctaAnim]);

  const startExam = useCallback(
    async (p: StartExamPayload) => {
      setStartLoading(true);
      try {
        const r = await examApi.startExam(p);
        if (r.data.success) {
          const examData = r.data.data ? r.data.data : null;
          reset();
          return { success: true, examData };
        }

        toast.error(r?.data?.message || ERRORS.SOMETHING_WRONG.message);
        return { success: false };
      } catch (err) {
        const errCon = getApiError(err);
        toast.error(errCon?.userMessage ?? ERRORS.SOMETHING_WRONG.message);
        return { success: false };
      } finally {
        setStartLoading(false);
      }
    },
    [reset, toast],
  );

  const handleStart = useCallback(async () => {
    const exam = user?.exam.title ?? '';
    const topic = `${exam} ${subject}`;
    const p: StartExamPayload = {
      exam,
      subject,
      topic,
      mode,
      totalQuestions: selectedQ,
    };

    const payload: GenQPayload = {
      exam: exam,
      subject: subject,
      topic,
      batchSize: 5,
      isNewContext: true,
    };

    if (mode === 'take_exam') {
      const r = await startExam(p);
      if (r.success && r.examData) {
        const examId = r?.examData?._id;
        replace(routes.AIExam, {
          exam,
          subject,
          topic,
          totalQuestions: selectedQ,
          examId,
        });
        await generateAIQuestions(payload);
        await userApi.getProfile();
      }
    } else {
      const r = await startExam(p);
      if (r.success) {
        replace(routes.MockTest, {
          exam,
          subject,
          topic,
          totalQuestions: selectedQ,
        });
        await generateAIQuestions(payload);
        await userApi.getProfile();
      }
    }
  }, [
    generateAIQuestions,
    mode,
    selectedQ,
    startExam,
    subject,
    user?.exam.title,
  ]);

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isBack={true}
        style={universalStyles.navbar}
        title={cfg.badge}
        isInnerActive={true}
        innerStyle={{
          borderColor: cfg.accent + 44,
          backgroundColor: cfg.badgeBg + 14,
        }}
        textStyle={[
          universalStyles.navBerText,
          { color: cfg.accent, fontSize: rs.font(12) },
        ]}
        icon={
          mode === 'take_exam' ? (
            <TrophyIcon c={cfg.accent} s={rs.font(13)} />
          ) : (
            <ClipBoardIcon c={cfg.accent} s={rs.font(13)} />
          )
        }
        children={<EmptyView />}
      />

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
                  scale: cardAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.96, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={['transparent', cfg.accent, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cardHairline}
          />

          <View style={styles.titleBlock}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: cfg.accent + '18',
                  borderColor: cfg.accent + '30',
                },
              ]}
            >
              {cfg.icon}
            </View>
            <View style={styles.titleText}>
              <Text style={styles.title}>{cfg.title}</Text>
              <Text style={styles.examCtx}>
                {user?.exam.title} — {subject}
              </Text>
            </View>
          </View>

          <LinearGradient
            colors={Colors.gradientHeroLine}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.divider}
          />

          <Text style={styles.instructionsHeading}>Instructions:</Text>
          <View style={styles.instructionsList}>
            {cfg.instructions.map((inst, i) => (
              <InstructionRow
                key={i}
                icon={inst.icon}
                text={inst.text}
                index={i}
                accent={cfg.accent}
                baseAnim={cardAnim}
              />
            ))}
          </View>
          <LinearGradient
            colors={Colors.gradientHeroLine}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.divider}
          />

          <LengthSelector
            selected={selectedQ}
            onChange={setSelectedQ}
            accent={cfg.accent}
            enterAnim={ctaAnim}
          />

          <StartExamButton
            questions={selectedQ}
            accent={cfg.accent}
            onPress={handleStart}
            enterAnim={ctaAnim}
          />
        </Animated.View>
      </ScrollView>

      <LoadingModal visible={startLoading} />
    </SimpleLayout>
  );
};

export default ExamInstructionsScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    scroll: {
      paddingHorizontal: rs.wp(2),
      paddingBottom: rs.verticalScale(40),
      paddingTop: rs.verticalScale(20),
    },
    card: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(22),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.2,
      shadowRadius: rs.scale(20),
      shadowOffset: { width: 0, height: rs.verticalScale(6) },
      elevation: 8,
      paddingHorizontal: rs.scale(20),
      paddingBottom: rs.scale(20),
    },
    cardHairline: {
      height: rs.verticalScale(2),
      marginBottom: rs.verticalScale(20),
    },
    titleBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(14),
      marginBottom: rs.verticalScale(16),
    },
    iconCircle: {
      width: rs.scale(48),
      height: rs.scale(48),
      borderRadius: rs.scale(14),
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    titleText: { flex: 1 },
    title: {
      fontSize: rs.font(20),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(3),
    },
    examCtx: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    divider: {
      height: rs.verticalScale(1),
      marginVertical: rs.verticalScale(16),
    },
    instructionsHeading: {
      fontSize: rs.font(13.5),
      fontFamily: Fonts.Bold,
      color: Colors.textSecondary,
      marginBottom: rs.verticalScale(14),
      letterSpacing: rs.scale(0.2),
    },
    instructionsList: { marginBottom: rs.verticalScale(4) },
  });
