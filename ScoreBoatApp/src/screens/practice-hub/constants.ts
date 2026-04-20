import { Mode } from '../../api';
import { AppColors } from '../../constants';

export const getModeMeta = (
  Colors: AppColors,
): Record<
  Mode,
  { label: string; key: string; accent: string; ctaLabel: string }
> => ({
  take_exam: {
    label: 'AI Exam',
    key: 'exam',
    accent: Colors.gold,
    ctaLabel: 'Continue to Topic',
  },
  prep_test: {
    label: 'Mock Test',
    key: 'mock',
    accent: Colors.mock,
    ctaLabel: 'Continue to Topic',
  },
  flashcards: {
    label: 'Flash Cards',
    key: 'card',
    accent: Colors.flashCard,
    ctaLabel: 'Continue to Topic',
  },
});

export interface MODE_DATA {
  key: string;
  modeId: Mode;
  icon: string;
  title: string;
  subtitle: string;
  badge: string;
  colors: string[];
  accentColor: string;
  delay: number;
}
