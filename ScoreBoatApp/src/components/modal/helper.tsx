import {
  AlertIcon,
  CheckIcon,
  ClipBoardIcon,
  CloseIcon,
  FlashCardIcon,
  TrophyIcon,
  WaringIcon,
} from '../../assets/icons';
import { AppColors } from '../../constants';
import { rs } from '../../utils';
import { FeedbackType, LimitReason, VariantConfig } from './constants';

export const getLimitConfig = (
  Colors: AppColors,
): Record<
  LimitReason,
  Omit<
    VariantConfig,
    | 'accent'
    | 'accentLight'
    | 'accentBg'
    | 'gradient'
    | 'actionLabel'
    | 'ringColor'
  >
> => ({
  FLASHCARD_LIMIT_REACHED: {
    icon: <FlashCardIcon s={rs.scale(28)} c={Colors.flashCard} />,
    heading: 'Flash Card Limit Reached',
    subheading:
      'You have reached your weekly flash card limit.\nTry again next week or upgrade your plan.',
  },
  EXAM_LIMIT_REACHED: {
    icon: <TrophyIcon s={rs.scale(28)} c={Colors.exam} />,
    heading: 'Exam Limit Reached',
    subheading:
      'You have reached your total exam limit for this plan.\nUpgrade to unlock more exams.',
  },
  MOCK_TEST_LIMIT_REACHED: {
    icon: <ClipBoardIcon s={rs.scale(28)} c={Colors.mock} />,
    heading: 'Mock Test Limit Reached',
    subheading:
      'You have reached your total mock test limit for this plan.\nUpgrade to continue.',
  },
});

export const getTypeConfig = (
  Colors: AppColors,
): Record<FeedbackType, VariantConfig> => ({
  limit: {
    icon: <WaringIcon s={rs.scale(28)} c={Colors.limitLight} />,
    heading: 'Limit Reached',
    subheading: 'You have reached your plan limit.',
    accent: Colors.limit,
    accentLight: Colors.limitLight,
    accentBg: Colors.limitBg,
    gradient: Colors.limitGradient,
    actionLabel: 'Upgrade Plan',
    ringColor: Colors.limit,
  },
  error: {
    icon: <CloseIcon s={rs.scale(28)} c={Colors.errorLight} />,
    heading: 'Something went wrong',
    subheading: 'An unexpected error occurred. Please try again.',
    accent: Colors.error,
    accentLight: Colors.errorLight,
    accentBg: Colors.errorBgF,
    gradient: Colors.errorGradientF,
    actionLabel: 'Try Again',
    ringColor: Colors.error,
  },
  success: {
    icon: <CheckIcon s={rs.scale(28)} c={Colors.successLight} />,
    heading: 'All Done!',
    subheading: 'Your action was completed successfully.',
    accent: Colors.success,
    accentLight: Colors.successLight,
    accentBg: Colors.successBgF,
    gradient: Colors.successGradientF,
    actionLabel: 'Continue',
    ringColor: Colors.success,
  },
  warning: {
    icon: <WaringIcon s={rs.scale(28)} c={Colors.limitLight} />,
    heading: 'Heads Up',
    subheading: 'Please review before continuing.',
    accent: Colors.gold,
    accentLight: Colors.goldLight,
    accentBg: Colors.limitBg,
    gradient: Colors.limitGradient,
    actionLabel: 'Got it',
    ringColor: Colors.gold,
  },
  info: {
    icon: <AlertIcon s={rs.scale(28)} c={Colors.infoLight} />,
    heading: 'Just so you know',
    subheading: 'Here is some information for you.',
    accent: Colors.info,
    accentLight: Colors.infoLight,
    accentBg: Colors.infoBgF,
    gradient: Colors.infoGradientF,
    actionLabel: 'OK',
    ringColor: Colors.info,
  },
});
