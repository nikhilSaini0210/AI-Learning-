import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import React, { FC, useCallback, useMemo, useState } from 'react';
import { useRoute } from '@react-navigation/native';
import { routes, SelectSubjectRoutePros } from '../../navigation';
import { SimpleLayout } from '../../components/layout';
import {
  AnimatedTitle,
  EmptyState,
  ErrorState,
  Navbar,
  ScoreBoatLoader,
} from '../../components/ui';
import { universalStyles } from '../../styles';
import { getModeMeta } from './constants';
import {
  BookshelfIcon,
  ClipBoardIcon,
  FlashCardIcon,
  TrophyIcon,
} from '../../assets/icons';
import { navigate, rs } from '../../utils';
import { useApi, useAuth, useTheme } from '../../hooks';
import { Fonts } from '../../constants';
import { onboardingApi } from '../../api/onboardingApi';
import { Subject } from '../../api';
import { ContinueButton, SubjectCard } from '../../components/practice-hub';

const SelectSubjectScreen: FC = () => {
  const route = useRoute<SelectSubjectRoutePros>();
  const { mode } = route?.params;
  const { user } = useAuth();
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const MODE_META = getModeMeta(Colors);

  const meta = MODE_META[mode];
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<Subject | null>(null);

  const {
    data: subjects,
    loading,
    error,
    execute: fetchSubjects,
  } = useApi<Subject[]>(
    useCallback(
      () =>
        onboardingApi.getSubjects({
          courseId: user?.course.courseId,
          examId: user?.exam.examId,
        }),
      [user?.course.courseId, user?.exam.examId],
    ),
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
    fetchSubjects();
  }, [fetchSubjects]);

  const handleContinue = useCallback(() => {
    if (!selected) return;

    const subject = selected.title;

    if (mode === 'flashcards') {
      navigate(routes.Flashcards, { subject });
      return;
    }

    if (mode === 'take_exam' || mode === 'prep_test') {
      navigate(routes.ExamInstruction, { subject, mode });
      return;
    }
  }, [mode, selected]);

  const renderItem = useCallback(
    ({ item, index }: { item: Subject; index: number }) => (
      <SubjectCard
        subject={item}
        index={index}
        selected={selected?._id === item._id}
        accentColor={meta.accent}
        onPress={() => setSelected(s => (s?._id === item._id ? null : item))}
      />
    ),
    [meta.accent, selected?._id],
  );

  const keyExtractor = useCallback((item: Subject) => item._id, []);

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isBack={true}
        style={universalStyles.navbar}
        title={meta.label}
        isInnerActive={true}
        innerStyle={{
          borderColor: meta.accent + 44,
          backgroundColor: meta.accent + 14,
        }}
        textStyle={[
          universalStyles.navBerText,
          { color: meta.accent, fontSize: rs.font(12) },
        ]}
        icon={
          meta.key === 'exam' ? (
            <TrophyIcon c={meta.accent} s={rs.font(13)} />
          ) : meta.key === 'mock' ? (
            <ClipBoardIcon c={meta.accent} s={rs.font(13)} />
          ) : (
            <FlashCardIcon c={meta.accent} s={rs.font(13)} />
          )
        }
        children={
          <View style={styles.examChip}>
            <Text style={styles.examChipText}>{user?.exam.title ?? 'JEE'}</Text>
          </View>
        }
      />

      <AnimatedTitle
        title="Select Subject"
        subTitle="Which subject would you like to practice?"
        style={{ marginTop: rs.verticalScale(10) }}
      />

      {loading ? (
        <View style={universalStyles.loaderMarginBottom}>
          <ScoreBoatLoader />
        </View>
      ) : error ? (
        <View style={universalStyles.paddingHorizontal}>
          <ErrorState
            message={error?.userMessage ?? 'Failed to load bookmark'}
            onPress={fetchSubjects}
          />
        </View>
      ) : (
        <FlatList
          data={subjects ?? []}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={[
            styles.listPad,
            { paddingBottom: rs.verticalScale(120) },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<BookshelfIcon s={rs.font(40)} c={Colors.gold} />}
              message={`No subjects found for ${user?.exam.title}`}
            />
          }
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

      <ContinueButton
        label={meta.ctaLabel}
        accent={meta.accent}
        disabled={!selected}
        onPress={handleContinue}
        visible={true}
      />
    </SimpleLayout>
  );
};

export default SelectSubjectScreen;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    examChip: {
      backgroundColor: Colors.rankBg1,
      borderRadius: rs.scale(10),
      borderWidth: 1,
      borderColor: Colors.goldShadowLight,
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(4),
    },
    examChipText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
    listPad: { paddingHorizontal: rs.wp(2) },
  });
