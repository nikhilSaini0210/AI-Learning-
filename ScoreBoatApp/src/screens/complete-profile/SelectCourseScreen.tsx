import { Animated, StyleSheet, View } from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { navigate, rs } from '../../utils';
import { SimpleLayout } from '../../components/layout';
import {
  AnimatedCard,
  AnimatedHeader,
  EmptyState,
  ErrorState,
  LogoName,
  OuterButton,
  ScoreBoatLoader,
} from '../../components/ui';
import {
  SelectionCard,
  StepBadge,
  TitleBlock,
} from '../../components/complete-profile';
import { Course } from '../../api';
import { useApi } from '../../hooks';
import { onboardingApi } from '../../api/onboardingApi';
import { routes } from '../../navigation';
import { universalStyles } from '../../styles';

const SelectCourseScreen: FC = () => {
  const s = useMemo(() => getStyles(), []);
  const [selected, setSelected] = useState<Course | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const enterAnims = useRef<Animated.Value[]>([]);
  const submitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    data: courses,
    loading,
    error,
    execute: fetchCourses,
  } = useApi<Course[]>(onboardingApi.getCourses, {
    immediate: true,
    errorToast: true,
    onSuccess: list => {
      if (!list?.length) return;

      enterAnims.current = list.map(() => new Animated.Value(0));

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
  });

  const handleSelect = useCallback((course: Course) => {
    setSelected(course);
  }, []);

  const handleContinue = useCallback(() => {
    if (!selected || submitting) return;

    setSubmitting(true);

    submitTimer.current = setTimeout(() => {
      navigate?.(routes.SelectExam, {
        courseId: selected.courseId,
        title: selected.title,
      });
      setSubmitting(false);
      submitTimer.current = null;
    }, 500);
  }, [selected, submitting]);

  useEffect(() => {
    return () => {
      if (submitTimer.current) {
        clearTimeout(submitTimer.current);
      }
      enterAnims.current.forEach(anim => anim.stopAnimation());
      enterAnims.current = [];
    };
  }, []);

  const courseList = courses ?? [];
  const showButton = !loading && !error && !!selected;

  return (
    <SimpleLayout>
      <View style={universalStyles.flex}>
        <AnimatedHeader>
          <LogoName />
          <StepBadge stepNo="1" totalSteps="2" />
          <TitleBlock
            title="Select Course"
            subtitle="Choose the course you want to practice"
          />
        </AnimatedHeader>

        {loading ? (
          <View style={s.loaderContainer}>
            <ScoreBoatLoader size={140} />
          </View>
        ) : (
          <AnimatedCard>
            {error ? (
              <ErrorState
                message="Failed to load courses"
                onPress={fetchCourses}
              />
            ) : courseList.length === 0 ? (
              <EmptyState message="No courses available right now." />
            ) : (
              (courseList ?? []).map((course, index) => (
                <SelectionCard
                  key={course.courseId}
                  selection={course}
                  isSelected={selected?.courseId === course.courseId}
                  onPress={() => handleSelect(course)}
                  enterAnim={enterAnims.current[index] ?? new Animated.Value(1)}
                />
              ))
            )}
          </AnimatedCard>
        )}
      </View>

      {showButton && (
        <OuterButton
          label={`Continue with ${selected!.title}`}
          onPress={handleContinue}
          loading={submitting}
          disabled={submitting}
        />
      )}
    </SimpleLayout>
  );
};

export default SelectCourseScreen;

const getStyles = () =>
  StyleSheet.create({
    loaderContainer: {
      flex: 1,
      marginTop: rs.verticalScale(30),
    },
  });
