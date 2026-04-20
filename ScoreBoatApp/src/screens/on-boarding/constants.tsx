import { Slide } from './interface';
import { AppColors } from '../../constants';
import {
  IllustAI,
  IllustFlash,
  IllustMock,
  IllustRank,
} from '../../assets/icons';

export const getSlides = (colors: AppColors): Slide[] => [
  {
    id: 0,
    accent: colors.exam,
    accentDim: colors.obExam,
    tag: 'AI-EXAM',
    headline: 'Simulate the\nReal Exam',
    body: 'Our AI creates personalised, syllabus-aligned exam papers in seconds — so you spend time learning, not searching.',
  },
  {
    id: 1,
    accent: colors.flashCard,
    accentDim: colors.obFlash,
    tag: 'FLASH CARDS',
    headline: 'Master Concepts\nwith Smart Cards',
    body: 'Flip through AI-generated flash cards that adapt to your weak spots and reinforce what matters most.',
  },
  {
    id: 2,
    accent: colors.mock,
    accentDim: colors.obMock,
    tag: 'MOCK TESTS',
    headline: 'Generate Practice\nExams Instantly',
    body: 'Full-length mock tests with immediate feedback, explanations, and difficulty tracking.',
  },
  {
    id: 3,
    accent: colors.success,
    accentDim: colors.obLeader,
    tag: 'LEADERBOARD',
    headline: 'Compete & Track\nYour Progress',
    body: "Watch your score climb the leaderboard. Compare with peers and see exactly how far you've come.",
  },
];

export const ILLUSTRATIONS = [IllustAI, IllustFlash, IllustMock, IllustRank];
