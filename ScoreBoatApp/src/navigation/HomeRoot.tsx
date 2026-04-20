import { StyleSheet, View } from 'react-native';
import React, { FC, useMemo, useState } from 'react';
import { TabKey } from './BottomTabbar/constants';
import ScoreBoatTabBar from './BottomTabbar/ScoreBoatTabBar';
import { ProfileScreen } from '../screens/profile';
import { DashboardScreen } from '../screens/dashboard';
import { LeaderboardScreen } from '../screens/leaderboard';
import { BookmarksScreen } from '../screens/bookmarks';
import { TabScreenProps } from '../context';
import { PracticeHubScreen } from '../screens/practice-hub';
import { useTheme } from '../hooks';
import { AppColors } from '../constants';
import { DEFAULT_TAB } from './constants';

const SCREEN_MAP: Record<TabKey, FC<TabScreenProps>> = {
  Dashboard: DashboardScreen,
  Leaderboard: LeaderboardScreen,
  PracticeHub: PracticeHubScreen,
  Bookmarks: BookmarksScreen,
  Profile: ProfileScreen,
};

const HomeRoot: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const [activeTab, setActiveTab] = useState<TabKey>(DEFAULT_TAB);

  const screenProps = useMemo<TabScreenProps>(
    () => ({ switchTab: setActiveTab }),
    [],
  );

  const ActiveScreen = SCREEN_MAP[activeTab] ?? SCREEN_MAP[DEFAULT_TAB];

  return (
    <View style={styles.root}>
      <View style={styles.screenArea}>
        <ActiveScreen {...screenProps} />
      </View>
      <ScoreBoatTabBar activeTab={activeTab} onTabPress={setActiveTab} />
    </View>
  );
};

export default HomeRoot;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: Colors.bgCard,
    },
    screenArea: {
      flex: 1,
      paddingBottom: 80,
    },
  });
