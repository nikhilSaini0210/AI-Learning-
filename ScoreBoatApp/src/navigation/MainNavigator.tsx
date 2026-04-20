import React, { FC, useMemo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainRootParamList, routes } from './Routes';
import { selectUser, useAuthStore } from '../store';
import {
  SelectCourseScreen,
  SelectExamScreen,
} from '../screens/complete-profile';
import HomeRoot from './HomeRoot';
import { EditProfileScreen, UpgradePlanScreen } from '../screens/profile';
import { BookmarkDetailScreen } from '../screens/bookmarks';
import { LeaderboardDetailScreen } from '../screens/leaderboard';
import { SelectSubjectScreen } from '../screens/practice-hub';
import {
  AiExamScreen,
  ExamInstructionsScreen,
  ExamResultScreen,
  FlashCardsScreen,
  MockTestScreen,
} from '../screens/start-test-flow';
import { PaymentScreen } from '../screens/Payment';
import { SCREEN_OPTIONS } from './constants';

const Stack = createNativeStackNavigator<MainRootParamList>();

const MainNavigator: FC = () => {
  const user = useAuthStore(selectUser);

  const hasCourse = Boolean(user?.course);
  const hasExam = Boolean(user?.exam);

  const initialRouteName = useMemo<keyof MainRootParamList>(() => {
    if (!hasCourse) return routes.SelectCourse;
    if (!hasExam) return routes.SelectExam;
    return routes.Home;
  }, [hasCourse, hasExam]);

  const selectExamInitialParams = useMemo(() => {
    if (hasCourse && user?.course) {
      return {
        courseId: user.course.courseId as string,
        title: user.course.title as string,
      };
    }
    return undefined;
  }, [hasCourse, user?.course]);

  const showSelectCourse = !hasCourse;
  const showSelectExam = !hasExam || !hasCourse;

  return (
    <Stack.Navigator
      screenOptions={SCREEN_OPTIONS}
      initialRouteName={initialRouteName}
    >
      {showSelectCourse && (
        <Stack.Screen
          name={routes.SelectCourse}
          component={SelectCourseScreen}
        />
      )}

      {showSelectExam && (
        <Stack.Screen
          name={routes.SelectExam}
          component={SelectExamScreen}
          initialParams={selectExamInitialParams}
        />
      )}

      <Stack.Screen name={routes.Home} component={HomeRoot} />

      <Stack.Screen name={routes.EditProfile} component={EditProfileScreen} />
      <Stack.Screen
        name={routes.BookmarkDetails}
        component={BookmarkDetailScreen}
      />
      <Stack.Screen
        name={routes.LeaderboardDetail}
        component={LeaderboardDetailScreen}
      />
      <Stack.Screen
        name={routes.SelectSubject}
        component={SelectSubjectScreen}
      />
      <Stack.Screen name={routes.Flashcards} component={FlashCardsScreen} />
      <Stack.Screen
        name={routes.ExamInstruction}
        component={ExamInstructionsScreen}
      />
      <Stack.Screen name={routes.MockTest} component={MockTestScreen} />
      <Stack.Screen name={routes.AIExam} component={AiExamScreen} />
      <Stack.Screen name={routes.ExamResult} component={ExamResultScreen} />
      <Stack.Screen name={routes.UpgradePlan} component={UpgradePlanScreen} />
      <Stack.Screen name={routes.Payment} component={PaymentScreen} />
    </Stack.Navigator>
  );
};

export default MainNavigator;
