import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { ITEM_HEIGHT, RowProps, SelectModalItem } from './constants';
import { usePressScale, useTheme } from '../../hooks';

function RowItem<T extends SelectModalItem>({
  item,
  labelExtractor,
  iconExtractor,
  subLabelExtractor,
  isSelected,
  isMultiSelect,
  onSelect,
  index,
}: RowProps<T>) {
  const { Colors } = useTheme();
  const ri = useMemo(() => getStyles(Colors), [Colors]);
  const enterAnim = useRef(new Animated.Value(0)).current;
  const { onIn, onOut, pressScale } = usePressScale();

  const selAnim = useRef(new Animated.Value(isSelected ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(enterAnim, {
      toValue: 1,
      friction: 8,
      tension: 80,
      delay: Math.min(index * 35, 400),
      useNativeDriver: true,
    }).start();
  }, [enterAnim, index]);

  useEffect(() => {
    Animated.timing(selAnim, {
      toValue: isSelected ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [isSelected, selAnim]);

  const bgColor = selAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.disBg, Colors.borderDarkBlue],
  });

  const borderColor = selAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.disBorder, Colors.selBorder],
  });

  const icon = iconExtractor?.(item);
  const label = labelExtractor(item);
  const subLabel = subLabelExtractor?.(item);

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === 'string') {
      const isEmoji = icon.length <= 4 && !icon.startsWith('http');
      if (isEmoji) {
        return (
          <View style={[ri.iconBubble, isSelected && ri.iconBubbleSel]}>
            <Text style={ri.iconEmoji}>{icon}</Text>
          </View>
        );
      }

      return (
        <View style={[ri.iconBubble, isSelected && ri.iconBubbleSel]}>
          <Text style={ri.iconEmoji}>🖼</Text>
        </View>
      );
    }

    return (
      <View style={[ri.iconBubble, isSelected && ri.iconBubbleSel]}>
        {icon}
      </View>
    );
  };

  return (
    <TouchableWithoutFeedback
      onPress={() => onSelect(item)}
      onPressIn={onIn}
      onPressOut={onOut}
    >
      <Animated.View
        style={{
          opacity: enterAnim,
          transform: [
            { scale: pressScale },
            {
              translateX: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.scale(-16), 0],
              }),
            },
          ],
        }}
      >
        <Animated.View
          style={[ri.row, { backgroundColor: bgColor, borderColor }]}
        >
          {renderIcon()}

          <View style={ri.labelWrap}>
            <Text
              style={[ri.label, isSelected && ri.labelSel]}
              numberOfLines={1}
            >
              {label}
            </Text>
            {subLabel && (
              <Text style={ri.subLabel} numberOfLines={1}>
                {subLabel}
              </Text>
            )}
          </View>

          {isMultiSelect ? (
            <Animated.View
              style={[
                ri.checkbox,
                isSelected && ri.checkboxSel,
                {
                  borderColor: selAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [Colors.tabBorder, Colors.gold],
                  }),
                },
              ]}
            >
              {isSelected && <Text style={ri.checkmark}>✓</Text>}
            </Animated.View>
          ) : (
            <View style={[ri.radio, isSelected && ri.radioSel]}>
              {isSelected && <View style={ri.radioDot} />}
            </View>
          )}
        </Animated.View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

export default RowItem;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      height: ITEM_HEIGHT,
      paddingHorizontal: rs.scale(16),
      marginHorizontal: rs.scale(4),
      marginVertical: rs.verticalScale(2),
      borderRadius: rs.moderateScale(14),
      borderWidth: 1,
      gap: rs.scale(12),
    },
    iconBubble: {
      width: rs.scale(38),
      height: rs.scale(38),
      borderRadius: rs.scale(12),
      backgroundColor: Colors.goldBgDark,
      borderWidth: 1,
      borderColor: Colors.mainTabBorder,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    iconBubbleSel: {
      backgroundColor: Colors.bgGold,
      borderColor: Colors.softGoldBorder,
    },
    iconEmoji: {
      fontSize: rs.font(20),
    },

    labelWrap: {
      flex: 1,
    },
    label: {
      fontSize: rs.font(14.5),
      fontFamily: Fonts.Medium,
      color: Colors.textSecondary,
    },
    labelSel: {
      color: Colors.textPrimary,
      fontFamily: Fonts.SemiBold,
    },
    subLabel: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(2),
    },

    radio: {
      width: rs.scale(20),
      height: rs.scale(20),
      borderRadius: rs.scale(10),
      borderWidth: 2,
      borderColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    radioSel: {
      borderColor: Colors.gold,
    },
    radioDot: {
      width: rs.scale(9),
      height: rs.scale(9),
      borderRadius: rs.scale(4.5),
      backgroundColor: Colors.gold,
      shadowColor: Colors.gold,
      shadowOpacity: 0.7,
      shadowRadius: rs.scale(4),
      shadowOffset: { width: 0, height: 0 },
    },

    checkbox: {
      width: rs.scale(22),
      height: rs.scale(22),
      borderRadius: rs.scale(6),
      borderWidth: 2,
      borderColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    checkboxSel: {
      backgroundColor: Colors.gold,
      borderColor: Colors.gold,
    },
    checkmark: {
      fontSize: rs.font(12),
      color: Colors.bgDeep,
      fontFamily: Fonts.Bold,
      lineHeight: rs.font(14),
    },
  });
