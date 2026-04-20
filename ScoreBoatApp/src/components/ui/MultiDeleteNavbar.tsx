import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { CloseIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  onCancel: () => void;
  selectedIds: Set<string>;
  onSelectAll: () => void;
  length: number;
}

const MultiDeleteNavbar: FC<Props> = ({
  onCancel,
  selectedIds,
  onSelectAll,
  length,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const heroAnim = useRef(new Animated.Value(0)).current;
  const heroSlide = useRef(new Animated.Value(-rs.verticalScale(20))).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    animRef.current = Animated.parallel([
      Animated.timing(heroAnim, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroSlide, {
        toValue: 0,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animRef.current.start();

    return () => {
      animRef.current?.stop();
    };
  }, [heroAnim, heroSlide]);

  const isAllSelected = selectedIds.size === length && length > 0;
  const navTitle =
    selectedIds.size > 0 ? `${selectedIds.size} selected` : 'Select items';

  return (
    <Animated.View
      style={[
        styles.navBar,
        { opacity: heroAnim, transform: [{ translateY: heroSlide }] },
      ]}
    >
      <TouchableOpacity
        onPress={onCancel}
        style={styles.backBtn}
        activeOpacity={0.7}
      >
        <CloseIcon s={rs.font(13)} c={Colors.gold} />
        <Text style={styles.backLabel}>Cancel</Text>
      </TouchableOpacity>

      <Text style={styles.navTitle} numberOfLines={1}>
        {navTitle}
      </Text>

      <TouchableOpacity
        onPress={onSelectAll}
        activeOpacity={0.7}
        disabled={length === 0}
        style={length === 0 && styles.disabled}
      >
        <Text style={styles.selectAllText}>
          {isAllSelected ? 'None' : 'All'}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default MultiDeleteNavbar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    navBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: rs.wp(2),
      paddingTop: rs.verticalScale(52),
      paddingBottom: rs.verticalScale(12),
      gap: rs.scale(5),
    },
    navTitle: {
      flex: 1,
      fontSize: rs.font(20),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      textAlign: 'center',
    },
    backBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(4),
    },
    backLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },
    selectAllText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },
    disabled: {
      opacity: 0.4,
    },
  });
