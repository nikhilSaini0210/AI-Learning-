import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useCallback, useMemo, useRef } from 'react';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import { TabKey, TABS } from '../../screens/auth/contsants';
import { Icon } from '../ui';
import { useTheme } from '../../hooks';
import { TAB_W } from './constants';

interface Props {
  activeTab: TabKey;
  onTabChange: (key: TabKey) => void;
  emailOpacity: Animated.Value;
  mobileOpacity: Animated.Value;
}

const AuthTabBar: FC<Props> = ({
  activeTab,
  onTabChange,
  emailOpacity,
  mobileOpacity,
}) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const tabLineX = useRef(new Animated.Value(0)).current;

  const pillStyle = useMemo(
    () => [
      s.tabActivePill,
      { width: TAB_W - rs.scale(4), transform: [{ translateX: tabLineX }] },
    ],
    [s.tabActivePill], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handleTabPress = useCallback(
    (key: TabKey, idx: number) => {
      if (key === activeTab) return;
      onTabChange(key);

      Animated.spring(tabLineX, {
        toValue: idx * TAB_W,
        friction: 9,
        tension: 120,
        useNativeDriver: true,
      }).start();

      const toEmail = key === 'email';
      Animated.parallel([
        Animated.timing(emailOpacity, {
          toValue: toEmail ? 1 : 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(mobileOpacity, {
          toValue: toEmail ? 0 : 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [activeTab, onTabChange, emailOpacity, mobileOpacity], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <View style={s.tabBar}>
      <Animated.View style={pillStyle} />
      {TABS.map((tab, idx) => {
        const isActive = tab.key === activeTab;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[s.tab, { width: TAB_W }]}
            onPress={() => handleTabPress(tab.key, idx)}
            activeOpacity={0.8}
          >
            <Icon
              name={tab.icon}
              iconFamily="Ionicons"
              size={rs.font(14)}
              color={isActive ? Colors.textGold : Colors.textMuted}
              styles={s.tabIcon}
            />
            <Text style={[s.tabLabel, isActive && s.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default AuthTabBar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    tabBar: {
      flexDirection: 'row',
      backgroundColor: Colors.bgInput,
      borderRadius: rs.moderateScale(12),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      padding: rs.scale(3),
      marginBottom: rs.verticalScale(4),
      position: 'relative',
    },
    tabActivePill: {
      position: 'absolute',
      top: rs.scale(3),
      left: rs.scale(3),
      height: rs.verticalScale(38),
      borderRadius: rs.moderateScale(10),
      backgroundColor: Colors.tabLogin,
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
    },
    tab: {
      height: rs.verticalScale(38),
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      zIndex: 1,
    },
    tabIcon: {
      marginBottom: rs.moderateScale(2),
      marginRight: rs.moderateScale(2),
    },
    tabLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Medium,
      color: Colors.textMuted,
    },
    tabLabelActive: {
      color: Colors.textGold,
      fontFamily: Fonts.SemiBold,
    },
  });
