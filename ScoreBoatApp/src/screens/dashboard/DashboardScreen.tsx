import {
  ActivityIndicator,
  Animated,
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
import { SimpleLayout } from '../../components/layout';
import { universalStyles } from '../../styles';
import {
  EmptyState,
  ErrorState,
  SectionHeader,
  StatCard,
} from '../../components/ui';
import { AppColors, Fonts } from '../../constants';
import { ERRORS, getApiError, navigate, rs } from '../../utils';
import {
  AIFeatureCard,
  CouponCarousel,
  HeroGreeting,
  PlanCard,
  RecentExamRow,
  StartTestButton,
} from '../../components/dashboard';
import {
  useApi,
  useAuth,
  useFeedbackModal,
  useTheme,
  useToast,
} from '../../hooks';
import { MainRootParamList, routes } from '../../navigation';
import { Coupon, examApi, RecentExam, userApi } from '../../api';
import { TabScreenProps } from '../../context';
import {
  BookshelfIcon,
  ClipBoardIcon,
  FlashCardIcon,
  TrophyIcon,
} from '../../assets/icons';
import { LoadingModal } from '../../components/modal';
import { onboardingApi } from '../../api/onboardingApi';
import {
  ANIM_CONFIG,
  makeSlide,
  SECTION_HEADER_STYLE,
  SECTION_HEADER_STYLE_TOP,
} from './constants';

const DashboardScreen: FC<TabScreenProps> = ({ switchTab }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { subscription: SUB } = useAuth();
  const { feedbackModal } = useFeedbackModal();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const anims = useRef({
    stats: new Animated.Value(0),
    cta: new Animated.Value(0),
    features: new Animated.Value(0),
    recent: new Animated.Value(0),
    plan: new Animated.Value(0),
    coupon: new Animated.Value(0),
  }).current;

  useEffect(() => {
    const sequence = Animated.stagger(
      70,
      Object.values(anims).map(a =>
        Animated.timing(a, { toValue: 1, ...ANIM_CONFIG }),
      ),
    );
    sequence.start();
    return () => sequence.stop();
  }, [anims]);

  const {
    data: recentExams,
    loading: examsLoading,
    error,
    execute: fetchRecentExams,
  } = useApi<RecentExam[]>(
    useCallback(() => examApi.getRecentResults(), []),
    { immediate: true, errorToast: true },
  );

  const {
    data: availableCoupons,
    loading: availableLoading,
    execute: fetchCoupons,
  } = useApi<Coupon[]>(
    useCallback(() => onboardingApi.getAllCoupons(), []),
    { immediate: true, errorToast: true },
  );

  const { loading: profileLoading, execute: fetchProfile } = useApi(
    useCallback(() => userApi.getProfile(), []),
    {
      immediate: true,
      errorToast: true,
    },
  );

  const onRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await Promise.allSettled([
        fetchProfile?.(),
        fetchCoupons?.(),
        fetchRecentExams?.(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, fetchCoupons, fetchProfile, fetchRecentExams]);

  const checkEligibility = useCallback(
    async (mode: string): Promise<boolean> => {
      setIsLoading(true);
      try {
        const r = await examApi.checkEligibility(mode);
        if (!r?.data?.success) return false;

        const { eligible, reason } = r.data.data as {
          eligible: boolean;
          reason?: string;
        };

        if (!eligible) {
          feedbackModal.limit({
            reason,
            actionLabel: 'Upgrade Plan',
            secondaryLabel: 'Maybe later',
            onAction: () => navigate(routes.UpgradePlan),
          });
          return false;
        }
        return true;
      } catch (err) {
        const apiError = getApiError(err);
        toast.error(apiError?.userMessage ?? ERRORS.SOMETHING_WRONG.message);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [feedbackModal, toast],
  );

  const handleStartTest = useCallback(() => {
    switchTab('PracticeHub');
  }, [switchTab]);

  const handleUpgrade = useCallback(() => {
    navigate(routes.UpgradePlan);
  }, []);

  const handleRetake = useCallback(
    async (exam: RecentExam) => {
      if (!exam) return;
      const eligible = await checkEligibility('take_exam');
      if (eligible) {
        navigate(routes.ExamInstruction, {
          subject: exam.subject,
          mode: 'take_exam',
        });
      }
    },
    [checkEligibility],
  );

  const handleFeatureNav = useCallback(
    async (mode: string, route: keyof MainRootParamList) => {
      const eligible = await checkEligibility(mode);
      if (eligible) navigate(route, { mode });
    },
    [checkEligibility],
  );

  const handleFlashCards = useCallback(
    () => handleFeatureNav('flashcards', routes.SelectSubject),
    [handleFeatureNav],
  );

  const handleMockTest = useCallback(
    () => handleFeatureNav('prep_test', routes.SelectSubject),
    [handleFeatureNav],
  );

  const handleTakeExam = useCallback(
    () => handleFeatureNav('take_exam', routes.SelectSubject),
    [handleFeatureNav],
  );

  const isFree = SUB?.planType === 'FREE';
  const examList = (recentExams ?? []).slice(0, 3);
  const coupons = availableCoupons ?? [];

  const mockStatLabel = isFree
    ? 'tests remaining'
    : 'tests remaining this month';
  const examStatLabel = isFree
    ? 'exams remaining'
    : 'exams remaining this month';
  const mockStat = `${
    isFree ? SUB?.mockTestsRemaining : SUB?.mockTestsRemainingThisMonth
  }`;
  const examStat = `${
    isFree ? SUB?.examsRemaining : SUB?.examsRemainingThisMonth
  }`;

  const iconMargin = { marginBottom: rs.verticalScale(8) };

  return (
    <SimpleLayout refreshing={isRefreshing} onRefresh={onRefresh}>
      <HeroGreeting />

      <Animated.View style={[styles.statsRow, makeSlide(anims.stats)]}>
        <StatCard
          icon={<BookshelfIcon s={rs.font(18)} c={Colors.gold} />}
          value={SUB?.examsRemaining ?? 0}
          label="Exams Left"
          accent={Colors.gold}
          delay={0}
          style={universalStyles.flex}
        />
        <StatCard
          icon={<ClipBoardIcon s={rs.font(18)} c={Colors.mock} />}
          value={SUB?.mockTestsRemaining ?? 0}
          label="Mock Tests Left"
          accent={Colors.mock}
          delay={60}
          style={universalStyles.flex}
        />
        <StatCard
          icon={<FlashCardIcon s={rs.font(18)} c={Colors.flashCard} />}
          value={SUB?.flashCardsRemainingThisWeek ?? 0}
          label="Flash Cards"
          accent={Colors.flashCard}
          delay={120}
          style={universalStyles.flex}
        />
      </Animated.View>

      <StartTestButton enterAnim={anims.cta} onPress={handleStartTest} />

      {coupons.length > 0 && (
        <>
          <SectionHeader
            title="Offers & Coupons"
            dot
            style={SECTION_HEADER_STYLE}
          />
          <CouponCarousel
            coupons={coupons}
            loading={availableLoading}
            enterAnim={anims.coupon}
          />
        </>
      )}

      <SectionHeader title="AI Features" dot style={SECTION_HEADER_STYLE} />
      <Animated.View style={[styles.featuresRow, makeSlide(anims.features)]}>
        <AIFeatureCard
          icon={
            <FlashCardIcon
              c={Colors.flashCard}
              s={rs.font(28)}
              styles={iconMargin}
            />
          }
          title="Flash Cards"
          desc="AI-generated cards tailored to your exam syllabus. New batch every week."
          stat={`${SUB?.flashCardsRemainingThisWeek}`}
          statLabel="left this week"
          colors={Colors.gradientAiCard}
          onPress={handleFlashCards}
          enterAnim={anims.features}
        />
        <AIFeatureCard
          icon={
            <ClipBoardIcon
              c={Colors.mock}
              s={rs.font(28)}
              styles={iconMargin}
            />
          }
          title="Mock Tests"
          desc={`Full exam with your subject & topic\nAI generates questions for you`}
          stat={mockStat}
          statLabel={mockStatLabel}
          colors={Colors.gradientAiCard}
          onPress={handleMockTest}
          enterAnim={anims.features}
        />
      </Animated.View>

      <Animated.View style={[styles.featuresRow, makeSlide(anims.features)]}>
        <AIFeatureCard
          icon={
            <TrophyIcon c={Colors.exam} s={rs.font(28)} styles={iconMargin} />
          }
          isImage
          title="Take Exam"
          desc={`Full-length timed simulation\nMatches real exam pattern`}
          stat={examStat}
          statLabel={examStatLabel}
          colors={Colors.gradientAiCard}
          onPress={handleTakeExam}
          enterAnim={anims.features}
        />
      </Animated.View>

      <SectionHeader
        title="Recent Exams"
        dot
        style={SECTION_HEADER_STYLE_TOP}
      />

      {examsLoading ? (
        <View style={styles.examsLoader}>
          <ActivityIndicator size="small" color={Colors.gold} />
          <Text style={styles.examsLoaderText}>Loading recent exams…</Text>
        </View>
      ) : error ? (
        <ErrorState
          message="Failed to load recent exams"
          onPress={fetchRecentExams}
        />
      ) : examList.length === 0 ? (
        <EmptyState
          style={styles.emptyExams}
          message="No exams yet"
          submessage="Take your first exam to see results here"
        />
      ) : (
        examList.map(exam => (
          <RecentExamRow
            key={exam._id}
            exam={exam}
            onRetake={handleRetake}
            enterAnim={anims.recent}
          />
        ))
      )}

      <SectionHeader title="Your Plan" dot style={SECTION_HEADER_STYLE_TOP} />
      <PlanCard enterAnim={anims.plan} onUpgrade={handleUpgrade} />

      <LoadingModal
        visible={
          isLoading || profileLoading || examsLoading || availableLoading
        }
      />
    </SimpleLayout>
  );
};

export default DashboardScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    statsRow: {
      flexDirection: 'row',
      gap: rs.scale(10),
      marginBottom: rs.verticalScale(20),
    },
    featuresRow: {
      flexDirection: 'row',
      gap: rs.scale(12),
      marginBottom: rs.verticalScale(8),
    },
    examsLoader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.scale(8),
      paddingVertical: rs.verticalScale(20),
    },
    examsLoaderText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    emptyExams: {
      alignItems: 'center',
      paddingVertical: rs.verticalScale(32),
      backgroundColor: Colors.bgCard,
      borderRadius: rs.moderateScale(18),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      marginBottom: rs.verticalScale(8),
    },
  });
