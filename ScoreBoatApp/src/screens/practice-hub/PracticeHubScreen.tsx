import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import React, { FC, useCallback, useMemo, useState } from 'react';
import { TabScreenProps } from '../../context';
import { SimpleLayout } from '../../components/layout';
import {
  EmptyState,
  ErrorState,
  HeroNavBar,
  PlanBadge,
  ScoreBoatLoader,
} from '../../components/ui';
import {
  useApi,
  useAuth,
  useFeedbackModal,
  useTheme,
  useToast,
} from '../../hooks';
import { universalStyles } from '../../styles';
import { ERRORS, getApiError, navigate, rs } from '../../utils';
import { ActiveExamStrip, ModeCard } from '../../components/practice-hub';
import { ExamTypeModal, LoadingModal } from '../../components/modal';
import { examApi, Mode, Modes } from '../../api';
import { routes } from '../../navigation';
import { onboardingApi } from '../../api/onboardingApi';
import { MODE_DATA } from './constants';

const PracticeHubScreen: FC<TabScreenProps> = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(), []);
  const { user } = useAuth();
  const { feedbackModal } = useFeedbackModal();
  const { toast } = useToast();

  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const examTitle = user?.exam?.title ?? 'JEE';
  const planCode = user?.planType ?? 'FREE';

  const {
    data: modes,
    loading,
    error,
    execute: fetchModes,
  } = useApi<Modes[]>(
    useCallback(() => onboardingApi.getModes(), []),
    {
      immediate: true,
      errorToast: true,
      onSuccess: () => {
        setRefreshing(false);
      },
    },
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchModes();
  }, [fetchModes]);

  const checkEligibility = useCallback(
    async (mode: string) => {
      setIsLoading(true);
      let success = false;
      try {
        const r = await examApi.checkEligibility(mode);
        if (r?.data?.success) {
          const { eligible, reason } = r?.data?.data as {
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
            success = false;
          } else {
            success = true;
          }
        }
      } catch (err) {
        const errorCon = getApiError(err);
        success = false;
        if (!errorCon) {
          toast.error(ERRORS.SOMETHING_WRONG.message);
          setIsLoading(false);
          return;
        }

        toast.error(errorCon.userMessage ?? ERRORS.SOMETHING_WRONG.message);
      } finally {
        setIsLoading(false);
        return success;
      }
    },
    [feedbackModal, toast],
  );

  const handleExamModalSelect = useCallback(
    async (mode: Mode) => {
      setShowModal(false);
      const r = await checkEligibility(mode);
      if (r) {
        navigate(routes.SelectSubject, { mode });
      }
    },
    [checkEligibility],
  );

  const handleFlashCard = useCallback(
    async (mode: Mode) => {
      const r = await checkEligibility(mode);
      if (r) {
        navigate?.(routes.SelectSubject, { mode });
      }
    },
    [checkEligibility],
  );

  const onPressItem = useCallback(
    (mode: MODE_DATA) => {
      if (mode.modeId === 'flashcards') {
        handleFlashCard(mode.modeId);
      } else {
        setShowModal(true);
      }
    },
    [handleFlashCard],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: MODE_DATA; index: number }) => (
      <View style={styles.cardWrapper} key={index}>
        <ModeCard
          icon={item.icon}
          title={item.title}
          subtitle={item.subtitle}
          badge={item.badge}
          colors={item.colors}
          accentColor={item.accentColor}
          delay={item.delay}
          onPress={() => onPressItem(item)}
        />
      </View>
    ),
    [onPressItem, styles],
  );

  const modeData = useMemo(() => {
    if (!modes) return [];

    const staticMode = {
      key: 'start_exam',
      modeId: 'start_exam' as Mode,
      icon: 'start_exam',
      title: 'Start Exam',
      subtitle: 'AI-generated question\nfrom your syllabus',
      badge: 'AI Powered',
      colors: Colors.gradientAiCard as string[],
      accentColor: Colors.gold,
      delay: 0,
    };

    const dynamicModes = modes
      .map((item, index) => {
        const common = {
          key: item.modeId,
          modeId: item.modeId as Mode,
          title: item.title,
          subtitle: item.description,
          delay: (index + 1) * 120,
        };

        switch (item.modeId) {
          case 'flashcards':
            return {
              ...common,
              icon: 'flash_card',
              badge: 'AI Powered',
              colors: Colors.gradientFlashcard,
              accentColor: Colors.flashCard,
            };

          case 'take_exam':
            return {
              ...common,
              icon: 'take_exam',
              colors: Colors.gradientExam,
              accentColor: Colors.exam,
            };

          case 'prep_test':
            return {
              ...common,
              icon: 'prep_test',
              colors: Colors.gradientMock,
              accentColor: Colors.mock,
            };

          default:
            return null;
        }
      })
      .filter(Boolean);

    return [staticMode, ...dynamicModes];
  }, [Colors, modes]);

  const allowedKeys = ['start_exam', 'flashcards'];

  const keyExtractor = useCallback((item: MODE_DATA) => item.key, []);

  return (
    <SimpleLayout isScrollable={false}>
      <HeroNavBar
        label="Ready to practice?"
        heading="Practice Hub"
        children={<PlanBadge plan={planCode} size="md" />}
        subHeading="What do you want to practice today?"
      />

      {loading ? (
        <View style={universalStyles.loaderContainer}>
          <ScoreBoatLoader />
        </View>
      ) : error ? (
        <View style={universalStyles.paddingHorizontal}>
          <ErrorState
            message={error?.userMessage ?? 'Failed to load modes'}
            onPress={fetchModes}
          />
        </View>
      ) : (
        <FlatList
          data={
            (modeData as MODE_DATA[])?.filter(item =>
              allowedKeys.includes(item.key),
            ) ?? []
          }
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState message={`No modes found.`} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.gold}
              colors={[Colors.gold]}
            />
          }
        />
      )}

      <ActiveExamStrip examTitle={examTitle} />

      <ExamTypeModal
        visible={showModal}
        exam={examTitle}
        onClose={() => setShowModal(false)}
        onSelect={handleExamModalSelect}
        options={
          (modeData as MODE_DATA[])?.filter(
            item => !allowedKeys.includes(item.key),
          ) ?? []
        }
      />

      <LoadingModal visible={isLoading} />
    </SimpleLayout>
  );
};

export default PracticeHubScreen;

const getStyles = () =>
  StyleSheet.create({
    container: {
      paddingHorizontal: rs.wp(2),
      paddingBottom: rs.verticalScale(24),
    },
    row: {
      justifyContent: 'space-between',
      marginBottom: rs.verticalScale(16),
      gap: rs.scale(12),
    },
    cardWrapper: {
      flex: 1,
    },
  });
