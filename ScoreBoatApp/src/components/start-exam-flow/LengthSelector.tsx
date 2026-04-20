import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { TEST_LENGTHS } from './constants';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  selected: number;
  onChange: (q: number) => void;
  accent: string;
  enterAnim: Animated.Value;
}

const LengthSelector: FC<Props> = ({
  selected,
  onChange,
  accent,
  enterAnim,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const selIdx = TEST_LENGTHS.findIndex(l => l.questions === selected);
  const itemW = (rs.wp(100) - rs.wp(10) - rs.scale(36) - rs.scale(8) * 2) / 3;

  const pillLeft = useRef(
    new Animated.Value(selIdx * (itemW + rs.scale(8))),
  ).current;

  useEffect(() => {
    const animated = Animated.spring(pillLeft, {
      toValue: selIdx * (itemW + rs.scale(8)),
      friction: 8,
      tension: 80,
      useNativeDriver: false,
    });

    animated.start();

    return () => animated.stop();
  }, [selIdx, pillLeft, itemW]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [
            {
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(10), 0],
              }),
            },
          ],
        },
      ]}
    >
      <Text style={styles.heading}>Select Test Length:</Text>
      <View style={styles.row}>
        <Animated.View
          style={[
            styles.pill,
            {
              width: itemW,
              left: pillLeft,
              backgroundColor: accent + '22',
              borderColor: accent,
            },
          ]}
        />

        {TEST_LENGTHS.map(len => {
          const isSelected = len.questions === selected;
          return (
            <TouchableOpacity
              key={len.questions}
              onPress={() => onChange(len.questions)}
              style={[styles.item, { width: itemW }]}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.itemLabel,
                  isSelected && { color: accent, fontFamily: Fonts.Bold },
                ]}
              >
                {len.label}
              </Text>
              <Text
                style={[styles.itemSub, isSelected && { color: accent + 'BB' }]}
              >
                {len.questions} Qs
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </Animated.View>
  );
};

export default LengthSelector;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: { marginBottom: rs.verticalScale(28) },
    heading: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(12),
    },
    row: {
      flexDirection: 'row',
      backgroundColor: Colors.bgInput,
      borderRadius: rs.moderateScale(14),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      padding: rs.scale(4),
      gap: rs.scale(8),
      position: 'relative',
      overflow: 'hidden',
    },
    pill: {
      position: 'absolute',
      top: rs.scale(4),
      bottom: rs.scale(4),
      borderRadius: rs.moderateScale(11),
      borderWidth: 1.5,
    },
    item: { alignItems: 'center', paddingVertical: rs.verticalScale(10) },
    itemLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.textMuted,
    },
    itemSub: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(1),
    },
  });
