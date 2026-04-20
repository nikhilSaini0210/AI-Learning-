import { Difficulty } from '../../api';
import { Colors } from '../../constants';
import { rs } from '../../utils';
import { TestLength } from './interface';

export const CARD_W = rs.screenWidth - rs.wp(10);
export const CARD_H = rs.verticalScale(500);
export const BATCH_SIZE = 20;
export const SWIPE_THRESHOLD = rs.screenWidth * 0.28;

export const DIFFICULTY_CFG: Record<
  Difficulty,
  { label: string; color: string; bg: string }
> = {
  easy: { label: 'Easy', color: Colors.success, bg: 'rgba(76,175,125,0.12)' },
  medium: { label: 'Medium', color: Colors.gold, bg: 'rgba(201,168,76,0.12)' },
  hard: { label: 'Hard', color: Colors.error, bg: 'rgba(224,92,92,0.12)' },
};

export const TEST_LENGTHS: TestLength[] = [
  { label: 'Short', questions: 25, duration: '~25 min' },
  { label: 'Medium', questions: 40, duration: '~40 min' },
  { label: 'Long', questions: 60, duration: '~60 min' },
];
