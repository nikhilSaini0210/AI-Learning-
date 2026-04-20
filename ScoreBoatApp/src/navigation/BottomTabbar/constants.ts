import { Platform } from 'react-native';
import { rs } from '../../utils';

export const FAB_SIZE = rs.scale(55);
export const ARCH_SIZE = FAB_SIZE + rs.scale(28);
export const SAFE_BOTTOM =
  Platform.OS === 'ios' ? rs.verticalScale(20) : rs.verticalScale(8);
export const INITIAL_SLIDE = rs.verticalScale(80);
export const ENTRY_DELAY = 100;
export const GLOW_SIZE = FAB_SIZE + rs.scale(26);
export const RING_SIZE = FAB_SIZE + rs.scale(22);
export const BORDER_RADIUS_BTN = rs.scale(28);
export const GLOW_BORDER_RADIUS = rs.moderateScale(18);
export const ICON_WRAP_SIZE = rs.scale(36);
export const RIPPLE_SIZE = rs.scale(56);

export type TabKey =
  | 'Dashboard'
  | 'Leaderboard'
  | 'PracticeHub'
  | 'Bookmarks'
  | 'Profile';

export interface Tab {
  key: TabKey;
  label: string;
  icon: string;
  iconOff: string;
  isCenter: boolean;
}

export const TABS: Tab[] = [
  {
    key: 'Dashboard',
    label: 'Home',
    icon: 'view-dashboard',
    iconOff: 'view-dashboard-outline',
    isCenter: false,
  },
  {
    key: 'Leaderboard',
    label: 'Ranks',
    icon: 'trophy',
    iconOff: 'trophy-outline',
    isCenter: false,
  },
  {
    key: 'PracticeHub',
    label: 'Practice Hub',
    icon: 'play-circle',
    iconOff: 'play-circle-outline',
    isCenter: true,
  },
  {
    key: 'Bookmarks',
    label: 'Saved',
    icon: 'bookmark',
    iconOff: 'bookmark-outline',
    isCenter: false,
  },
  {
    key: 'Profile',
    label: 'Profile',
    icon: 'account',
    iconOff: 'account-outline',
    isCenter: false,
  },
];

export interface Props {
  activeTab?: TabKey;
  onTabPress?: (tab: TabKey) => void;
}

export interface CenterFabProps {
  isActive: boolean;
  onPress: () => void;
}

export interface TabItemProps {
  tab: Tab;
  isActive: boolean;
  onPress: () => void;
}
