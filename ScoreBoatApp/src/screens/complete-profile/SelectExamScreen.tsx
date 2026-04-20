import { Animated, Easing, StyleSheet, View } from 'react-native';
import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import { AuthLayout } from '../../components/layout';
import {
  AnimatedCard,
  BackButton,
  EmptyState,
  ErrorState,
  LogoName,
  OuterButton,
  ScoreBoatLoader,
  SearchBar,
} from '../../components/ui';
import {
  SelectionCard,
  StepBadge,
  TitleBlock,
} from '../../components/complete-profile';
import { useRoute } from '@react-navigation/native';
import { SelectExamRouteProp } from '../../navigation';
import { Exam, userApi } from '../../api';
import { useApi, useDebounce, useToast } from '../../hooks';
import { onboardingApi } from '../../api/onboardingApi';
import { ERRORS, getApiError, rs } from '../../utils';
import { SearchIcon } from '../../assets/icons';
import { universalStyles } from '../../styles';

const SelectExamScreen: FC = () => {
  const route = useRoute<SelectExamRouteProp>();
  const courseId = route.params?.courseId;
  const title = route.params?.title;
  const { toast } = useToast();

  const [selected, setSelected] = useState<Exam | null>(null);
  const [query, setQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const enterAnims = useRef<Animated.Value[]>([]);
  const hasMounted = useRef(false);
  const searchSlide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(searchSlide, {
      toValue: 1,
      duration: 280,
      delay: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => {
      anim.stop();
      searchSlide.setValue(0);
    };
  }, [searchSlide]);

  const debouncedQuery = useDebounce(query, 500);

  const {
    data: exams,
    loading,
    error,
    execute: fetchExams,
  } = useApi<Exam[]>(
    useCallback(
      () =>
        onboardingApi.getExams({
          courseId,
          search: debouncedQuery || undefined,
          limit: debouncedQuery ? undefined : 6,
        }),
      [courseId, debouncedQuery],
    ),
    {
      immediate: true,
      errorToast: true,
      onSuccess: all => {
        if (!all?.length) return;
        enterAnims.current = all.map(() => new Animated.Value(0));
        Animated.stagger(
          80,
          enterAnims.current.map(a =>
            Animated.spring(a, {
              toValue: 1,
              friction: 7,
              tension: 80,
              useNativeDriver: true,
            }),
          ),
        ).start();
      },
    },
  );

  useEffect(() => {
    if (!courseId || !hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    fetchExams();
  }, [debouncedQuery, courseId, fetchExams]);

  useEffect(() => {
    if (!selected || !exams?.length) return;
    const stillVisible = exams.some(e => e.examId === selected.examId);
    if (!stillVisible) setSelected(null);
  }, [exams, selected]);

  const handleConfirm = useCallback(async () => {
    if (!selected || !courseId || !title || submitting) return;
    setSubmitting(true);
    try {
      const { data } = await userApi.addCourseAndExam({
        course: { courseId, title },
        exam: { examId: selected.examId, title: selected.title },
      });
      if (data.success) {
        toast.success(data.message ?? 'Profile set up successfully!');
      }
    } catch (err: unknown) {
      const apiError = getApiError(err);
      toast.error(
        apiError?.userMessage ??
          ERRORS.SET_PROFILE_FAILED.message ??
          ERRORS.SOMETHING_WRONG.message,
      );
    } finally {
      setSubmitting(false);
    }
  }, [selected, courseId, title, submitting, toast]);

  const examList = exams ?? [];
  const showButton = !loading && !error && !!selected;

  return (
    <>
      <AuthLayout>
        <View style={universalStyles.flex}>
          <View style={styles.header}>
            <BackButton style={styles.backBtn} backtitle="Back" />
            <LogoName />
          </View>

          <StepBadge stepNo="2" totalSteps="2" />
          <TitleBlock
            title="Select Exam"
            subtitle="Choose the exam you want to prepare for"
          />
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search for the exam names"
            slideAnim={searchSlide}
            style={styles.search}
          />

          {loading ? (
            <View style={styles.loaderContainer}>
              <ScoreBoatLoader size={140} />
            </View>
          ) : (
            <AnimatedCard>
              {error ? (
                <ErrorState
                  message={error.userMessage ?? 'Failed to load exams'}
                  onPress={fetchExams}
                />
              ) : examList.length === 0 ? (
                <EmptyState
                  message={
                    query ? `No results for "${query}"` : 'No exams available.'
                  }
                  icon={query ? <SearchIcon /> : undefined}
                  submessage={query ? 'Try a different search term' : undefined}
                />
              ) : (
                examList.map((exam, index) => (
                  <SelectionCard
                    key={exam.examId}
                    selection={exam}
                    isSelected={selected?.examId === exam.examId}
                    onPress={() => setSelected(exam)}
                    enterAnim={
                      enterAnims.current[index] ?? new Animated.Value(1)
                    }
                  />
                ))
              )}
            </AnimatedCard>
          )}
        </View>

        {showButton && <View style={{ height: rs.verticalScale(100) }} />}
      </AuthLayout>

      {showButton && (
        <OuterButton
          label={`Continue with ${selected.title}`}
          onPress={handleConfirm}
          loading={submitting}
          disabled={submitting}
        />
      )}
    </>
  );
};

export default SelectExamScreen;

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
  },
  loaderContainer: {
    flex: 1,
    marginTop: rs.verticalScale(30),
  },
  search: {
    paddingBottom: rs.verticalScale(18),
  },
});
