import { LinkingOptions, RouteProp } from '@react-navigation/native';
import { Course, LeaderboardEntry, Mode, Plans } from '../api';
import { TabKey } from './BottomTabbar';
import { Question } from '../hooks';
import { AnswerState } from '../screens/start-test-flow';

export interface TabScreenProp {
  onTabPress?: (tab: TabKey) => void;
}

export enum routes {
  Splash = '@splash',
  OnBoarding = '@on_boarding',

  Auth = '@auth',
  Main = '@main',
  Home = '@home',

  //AUTH SCREENS
  Register = '@register',
  Login = '@login',
  ForgotPassword = '@forgot_password',
  ResetPassword = '@auth_reset_password',
  EmailOtpVerify = '@email_otp_verify',

  SelectCourse = '@select_course',
  SelectExam = '@select_exam',
  SelectSubject = '@select_subject',
  Flashcards = '@flashcards',
  ExamInstruction = '@exam_instruction',
  AIExam = '@ai_exam',
  MockTest = '@mock_test',
  ExamResult = '@exam_result',
  EditProfile = '@edit_profile',
  BookmarkDetails = '@bookmark_details',
  LeaderboardDetail = '@leaderboard_detail',
  UpgradePlan = '@upgrade_plan',
  Payment = '@payment',
}

export type RootStackParamList = {
  [routes.OnBoarding]: undefined;
  [routes.Auth]: undefined;
  [routes.Main]: undefined;
};

export type AuthStackParamList = {
  [routes.Login]: undefined;
  [routes.Register]: undefined;
  [routes.ForgotPassword]: undefined;
  [routes.ResetPassword]: { email: string };
  [routes.EmailOtpVerify]: { email: string; flow: EmailOtpFlow };
};

export type MainRootParamList = {
  [routes.SelectCourse]: undefined;
  [routes.SelectExam]: Course;
  [routes.Home]: undefined;
  [routes.EditProfile]: undefined;
  [routes.BookmarkDetails]: { bookmarkId: string; bookmarkType: string };
  [routes.LeaderboardDetail]: {
    entry: LeaderboardEntry;
    isCurrentUser?: boolean;
  };
  [routes.SelectSubject]: { mode: Mode };
  [routes.Flashcards]: { subject: string };
  [routes.ExamInstruction]: { mode: Mode; subject: string };
  [routes.MockTest]: {
    exam: string;
    subject: string;
    topic: string;
    totalQuestions: number;
  };
  [routes.AIExam]: {
    exam: string;
    subject: string;
    topic: string;
    totalQuestions: number;
    examId: string;
  };
  [routes.ExamResult]: {
    questions?: Question[];
    answers?: AnswerState[];
    score?: number;
    total?: number;
    subject?: string;
    exam?: string;
    mode: Mode;
    examId?: string;
  };
  [routes.UpgradePlan]: undefined;
  [routes.Payment]: { iPlan: Plans };
};

export type AppParamList = RootStackParamList &
  AuthStackParamList &
  MainRootParamList;

// ROUTES PARAMS
export type EmailOtpFlow = 'login' | 'forgot_password';

export type EmailOtpRouteProp = RouteProp<
  AuthStackParamList,
  routes.EmailOtpVerify
>;

export type ResetPasswordRouteProp = RouteProp<
  AuthStackParamList,
  routes.ResetPassword
>;

export type SelectExamRouteProp = RouteProp<
  MainRootParamList,
  routes.SelectExam
>;

export type BookmarkDetailsRoutePros = RouteProp<
  MainRootParamList,
  routes.BookmarkDetails
>;

export type LeaderboardDetailsRoutePros = RouteProp<
  MainRootParamList,
  routes.LeaderboardDetail
>;

export type SelectSubjectRoutePros = RouteProp<
  MainRootParamList,
  routes.SelectSubject
>;

export type FlashcardsRoutePros = RouteProp<
  MainRootParamList,
  routes.Flashcards
>;

export type ExamInstructionRoutePros = RouteProp<
  MainRootParamList,
  routes.ExamInstruction
>;

export type ExamResultRoutePros = RouteProp<
  MainRootParamList,
  routes.ExamResult
>;

export type MockTestRoutePros = RouteProp<MainRootParamList, routes.MockTest>;

export type AIExamRoutePros = RouteProp<MainRootParamList, routes.AIExam>;

export type PaymentRoutePros = RouteProp<MainRootParamList, routes.Payment>;

export const linking: LinkingOptions<AppParamList> = {
  prefixes: ['myapp://', 'https://smarta-prep.onrender.com'],
  config: {
    screens: {
      [routes.Auth]: {
        screens: {
          [routes.Login]: 'login',
        },
      },
    },
  },
};
