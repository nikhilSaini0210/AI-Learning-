import { Animated, StyleSheet, View } from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ENTRY_DELAY,
  INITIAL_SLIDE,
  Props,
  SAFE_BOTTOM,
  TabKey,
  TABS,
} from './constants';
import { rs } from '../../utils';
import BarBackground from './BarBackground';
import CenterFab from './CenterFab';
import TabItem from './TabItem';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';
import { DEFAULT_TAB } from '../constants';

const ScoreBoatTabBar: FC<Props> = ({
  activeTab: externalActive,
  onTabPress,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const [activeTab, setActiveTab] = useState<TabKey>(
    externalActive ?? DEFAULT_TAB,
  );

  const barSlide = useRef(new Animated.Value(INITIAL_SLIDE)).current;
  const barOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const entry = Animated.parallel([
      Animated.spring(barSlide, {
        toValue: 0,
        friction: 8,
        tension: 60,
        delay: ENTRY_DELAY,
        useNativeDriver: true,
      }),
      Animated.timing(barOpacity, {
        toValue: 1,
        duration: 260,
        delay: ENTRY_DELAY,
        useNativeDriver: true,
      }),
    ]);

    entry.start();

    return () => {
      entry.stop();
      barSlide.setValue(INITIAL_SLIDE);
      barOpacity.setValue(0);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (externalActive != null && externalActive !== activeTab) {
      setActiveTab(externalActive);
    }
  }, [externalActive]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePress = useCallback(
    (key: TabKey) => {
      setActiveTab(key);
      onTabPress?.(key);
    },
    [onTabPress],
  );

  const animatedStyle = useMemo(
    () => ({
      paddingBottom: SAFE_BOTTOM,
      transform: [{ translateY: barSlide }],
      opacity: barOpacity,
    }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <BarBackground />

      <View style={styles.row}>
        {TABS.map(tab =>
          tab.isCenter ? (
            <CenterFab
              key={tab.key}
              isActive={activeTab === tab.key}
              onPress={() => handlePress(tab.key)}
            />
          ) : (
            <TabItem
              key={tab.key}
              tab={tab}
              isActive={activeTab === tab.key}
              onPress={() => handlePress(tab.key)}
            />
          ),
        )}
      </View>
    </Animated.View>
  );
};

export default ScoreBoatTabBar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.35,
      shadowRadius: rs.scale(20),
      shadowOffset: { width: 0, height: -rs.verticalScale(4) },
      elevation: 20,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      paddingTop: rs.verticalScale(8),
    },
  });
