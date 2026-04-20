import { Easing } from 'react-native';
import { rs } from '../../utils';

export const greetingFor = (): string => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export const H_PADDING = rs.wp(5) * 2;
export const CARD_GAP = rs.scale(12);
export const CARD_W = rs.screenWidth - H_PADDING;

export const AUTO_SCROLL_MS = 4000;

export const HERO_ANIM_CONFIG = {
  toValue: 1,
  duration: 380,
  easing: Easing.out(Easing.cubic),
  useNativeDriver: true,
} as const;

export const ORB_ANIM_CONFIG = {
  duration: 2000,
  easing: Easing.inOut(Easing.sin),
  useNativeDriver: true,
} as const;

export const ENTER_TRANSLATE: [number, number] = [rs.verticalScale(16), 0];
