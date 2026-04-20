import {
  ArmFlexIcon,
  BulbIcon,
  ChartBarIcon,
  CheckBox,
  CheckCircleIcon,
  ClipBoardIcon,
  FlashCardIcon,
  RobotIcon,
  SaveIcon,
  StartShootingIcon,
  SwipHoriIcon,
  TimerIcon,
  TrendingIcon,
  TrophyIcon,
  WaringIcon,
} from '../../assets/icons';
import { AppColors } from '../../constants';
import { rs } from '../../utils';

export const getModeConfig = (Colors: AppColors) => ({
  take_exam: {
    title: 'AI Exam Instructions',
    subtitle: 'Timed exam with AI-generated questions',
    icon: <TrophyIcon c={Colors.gold} s={rs.font(24)} />,
    accent: Colors.gold,
    accentLight: Colors.goldLight,
    badge: 'AI Generated',
    badgeBg: Colors.goldBg,
    instructions: [
      {
        icon: <TimerIcon c={Colors.textMuted} s={rs.font(15)} />,
        text: 'This is a timed exam. You will have a countdown timer.',
      },
      {
        icon: <WaringIcon c={Colors.limit} s={rs.font(15)} />,
        text: 'Answer all questions carefully. You cannot go back once you move forward.',
      },
      {
        icon: <ChartBarIcon c={Colors.success} s={rs.font(15)} />,
        text: 'Your score will be displayed at the end.',
      },
      {
        icon: <SaveIcon c={Colors.gold} s={rs.font(15)} />,
        text: 'Results will be saved to your dashboard.',
      },
      {
        icon: <RobotIcon c={Colors.success} s={rs.font(15)} />,
        text: 'Questions are AI-generated and tailored to your exam pattern.',
      },
    ],
  },
  prep_test: {
    title: 'Prep Test Instructions',
    subtitle: 'Practice with immediate feedback',
    icon: <ClipBoardIcon c={Colors.mock} s={rs.font(24)} />,
    accent: Colors.mock,
    accentLight: Colors.mockLight,
    badge: 'Mock Test',
    badgeBg: Colors.mockBorder,
    instructions: [
      {
        icon: <BulbIcon c={Colors.gold} s={rs.font(15)} />,
        text: 'This is a practice test with immediate feedback.',
      },
      {
        icon: <CheckCircleIcon c={Colors.success} s={rs.font(15)} />,
        text: 'Answers will be revealed after each question.',
      },
      {
        icon: <FlashCardIcon c={Colors.flashCard} s={rs.font(15)} />,
        text: 'Keywords and flashcards will be available for each topic.',
      },
      {
        icon: <SwipHoriIcon c={Colors.textSecondary} s={rs.font(15)} />,
        text: 'You can navigate back and forth between questions.',
      },
      {
        icon: <SaveIcon c={Colors.gold} s={rs.font(15)} />,
        text: 'Your progress will be saved.',
      },
    ],
  },
});

export const getGradeConfig = (Colors: AppColors) => [
  {
    min: 90,
    label: 'Outstanding',
    emoji: <TrophyIcon s={rs.font(16)} c={Colors.limitLight} />,
    color: Colors.limitLight,
  },
  {
    min: 75,
    label: 'Excellent',
    emoji: <StartShootingIcon s={rs.font(16)} c={Colors.gold} />,
    color: Colors.gold,
  },
  {
    min: 60,
    label: 'Good',
    emoji: <CheckBox s={rs.font(16)} c={Colors.success} />,
    color: Colors.success,
  },
  {
    min: 40,
    label: 'Average',
    emoji: <TrendingIcon s={rs.font(16)} c={Colors.flashCard} />,
    color: Colors.flashCard,
  },
  {
    min: 0,
    label: 'Keep Going',
    emoji: <ArmFlexIcon s={rs.font(16)} c={Colors.error} />,
    color: Colors.error,
  },
];
