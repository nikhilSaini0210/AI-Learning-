import { FC } from 'react';
import { AppColors } from '../../constants';
import { BookmarkIcon, FlashCardIcon, HelpCircle } from '../../assets/icons';

export type BookmarkType = 'flashcard' | 'question';
export type SortOrder = 'asc' | 'desc';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type FilterTab = 'all' | 'flashcard' | 'question';

export const getDifficultyConfig = (colors: AppColors) => ({
  easy: { label: 'Easy', color: colors.success, bg: colors.successBg },
  medium: { label: 'Medium', color: colors.gold, bg: colors.goldBg },
  hard: { label: 'Hard', color: colors.error, bg: colors.errorsBg },
});

export const getTabs = (
  colors: AppColors,
): {
  key: FilterTab;
  label: string;
  icon: string;
  color: string;
}[] => [
  {
    key: 'all',
    label: 'All',
    icon: 'bookmark',
    color: colors.error,
  },
  {
    key: 'flashcard',
    label: 'Flash Cards',
    icon: 'cards-outline',
    color: colors.flashCard,
  },
  {
    key: 'question',
    label: 'Questions',
    icon: 'help-circle-outline',
    color: colors.gold,
  },
];

export const TAB_ICONS: Record<FilterTab, FC<{ c: string; s: number }>> = {
  all: BookmarkIcon,
  flashcard: FlashCardIcon,
  question: HelpCircle,
};
