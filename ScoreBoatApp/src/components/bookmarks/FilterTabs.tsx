import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useCallback, useMemo, useRef, useState } from 'react';
import { FilterTab, getTabs, TAB_ICONS } from '../../screens/bookmarks';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  active: FilterTab;
  counts: Record<FilterTab, number>;
  onChange: (t: FilterTab) => void;
}

const LEFT_SUB = 2.2;

const FilterTabs: FC<Props> = ({ active, counts, onChange }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const TABS = useMemo(() => getTabs(Colors), [Colors]);

  const [containerWidth, setContainerWidth] = useState(0);
  const TAB_W = containerWidth > 0 ? containerWidth / TABS.length : 0;

  const indicatorAnim = useRef(new Animated.Value(0)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);
  const isFirstLayout = useRef(true);

  const runIndicator = useCallback(
    (width: number, skipAnimation = false) => {
      if (width === 0) return;
      const idx = TABS.findIndex(t => t.key === active);
      if (idx === -1) return;
      const toValue =
        idx === TABS.length - 1 ? idx * width - LEFT_SUB : idx * width;

      animRef.current?.stop();

      if (skipAnimation) {
        indicatorAnim.setValue(toValue);
        return;
      }

      animRef.current = Animated.spring(indicatorAnim, {
        toValue,
        friction: 8,
        tension: 80,
        useNativeDriver: false,
      });
      animRef.current.start();
    },
    [active, TABS, indicatorAnim],
  );

  const onLayout = useCallback(
    (e: { nativeEvent: { layout: { width: number } } }) => {
      const width = e.nativeEvent.layout.width;
      setContainerWidth(width);
      if (isFirstLayout.current) {
        isFirstLayout.current = false;
        runIndicator(width, true);
      } else {
        runIndicator(width);
      }
    },
    [runIndicator],
  );

  const prevActive = useRef(active);
  if (prevActive.current !== active) {
    prevActive.current = active;
    runIndicator(TAB_W);
  }

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      {TAB_W > 0 && (
        <Animated.View
          style={[styles.indicator, { width: TAB_W, left: indicatorAnim }]}
        />
      )}
      {TABS.map(tab => {
        const isActive = tab.key === active;
        const Icon = TAB_ICONS[tab.key];
        const count = counts[tab.key] ?? 0;

        return (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, TAB_W > 0 && { width: TAB_W }]}
            onPress={() => onChange(tab.key)}
            activeOpacity={0.7}
          >
            {Icon && <Icon c={tab.color} s={rs.font(12)} />}
            <Text
              style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
            {count > 0 && (
              <View style={[styles.badge, isActive && styles.badgeActive]}>
                <Text
                  style={[styles.badgeText, isActive && styles.badgeTextActive]}
                  numberOfLines={1}
                >
                  {count > 99 ? '99+' : count}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default FilterTabs;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      position: 'relative',
      backgroundColor: Colors.bgCard,
      borderRadius: rs.moderateScale(16),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      marginBottom: rs.verticalScale(16),
      overflow: 'hidden',
    },
    indicator: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      backgroundColor: Colors.rankBg1,
      borderRadius: rs.moderateScale(16),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
    },
    tab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: rs.verticalScale(10),
      flexDirection: 'row',
      gap: rs.scale(4),
    },
    tabLabel: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Medium,
      color: Colors.textMuted,
    },
    tabLabelActive: { fontFamily: Fonts.Bold, color: Colors.gold },
    badge: {
      backgroundColor: Colors.tabBorder,
      borderRadius: rs.scale(10),
      minWidth: rs.scale(17),
      height: rs.scale(17),
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: rs.scale(4),
    },
    badgeActive: {
      backgroundColor: Colors.goldBorder,
    },
    badgeText: {
      fontSize: rs.font(9),
      fontFamily: Fonts.Bold,
      color: Colors.textMuted,
    },
    badgeTextActive: { color: Colors.gold },
  });
