import { AppColors } from '../../constants';
import { rs } from '../../utils';

export const RING_SIZE = rs.scale(120);
export const STROKE = rs.scale(10);
export const RADIUS = (RING_SIZE - STROKE) / 2;
export const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export type RankKey = 1 | 2 | 3;

export const getRanksConfig = (colors: AppColors) => ({
  1: {
    gradient: colors.gradientRank1 as string[],
    labelColor: colors.rankText1,
    bg: colors.rankBg1,
    border: colors.rankBorder1,
    shadow: colors.rankShadow1,
    crown: 'crown',
    label: '1st',
    podiumH: rs.verticalScale(120),
  },
  2: {
    gradient: colors.gradientRank2 as string[],
    labelColor: colors.rankText2,
    bg: colors.rankBg2,
    border: colors.rankBorder2,
    shadow: colors.rankShadow2,
    crown: 'silver',
    label: '2nd',
    podiumH: rs.verticalScale(90),
  },
  3: {
    gradient: colors.gradientRank3 as string[],
    labelColor: colors.rankText3,
    bg: colors.rankBg3,
    border: colors.rankBorder3,
    shadow: colors.rankShadow3,
    crown: 'bronze',
    label: '3rd',
    podiumH: rs.verticalScale(70),
  },
});

export const getDefaultConfig = (colors: AppColors) => ({
  gradient: colors.gradientRank0,
  labelColor: colors.textSecondary,
  bg: colors.rankBg0,
  border: colors.tabBorder,
  shadow: colors.tabBorder,
  crown: '',
  label: '',
});

export const scoreColor = (pct: number, colors: AppColors) => {
  if (pct >= 70) return colors.success;
  if (pct >= 40) return colors.gold;
  return colors.error;
};

export const rankSuffix = (rank: number) => {
  if (rank === 1) return '1st';
  if (rank === 2) return '2nd';
  if (rank === 3) return '3rd';
  return `${rank}th`;
};
