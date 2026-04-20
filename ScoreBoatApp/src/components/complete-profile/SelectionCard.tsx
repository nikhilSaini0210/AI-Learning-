import {
  Animated,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { Icon } from '../ui';
import { usePressScale, useTheme } from '../../hooks';
import { CheckIcon } from '../../assets/icons';

type SelectionType = {
  examId?: string;
  title: string;
  courseId?: string;
  subjectId?: string;
};

interface SelectionProps {
  selection: SelectionType;
  isSelected: boolean;
  onPress: () => void;
  enterAnim: Animated.Value;
}

const SPRING_CONFIG = {
  friction: 7,
  tension: 120,
  useNativeDriver: false,
} as const;

type IconFamily = 'FontAwesome' | 'Ionicons' | 'MaterialCommunityIcons';

const ICON_MAP: Record<string, { name: string; family: IconFamily }> = {
  student: { name: 'graduation-cap', family: 'FontAwesome' },
  cyber_awareness: { name: 'shield-sharp', family: 'Ionicons' },
  default: { name: 'target', family: 'MaterialCommunityIcons' },
};

const resolveSlug = (s: SelectionType): string =>
  s.subjectId ?? s.examId ?? s.courseId ?? s.title;

const SelectionCard: FC<SelectionProps> = ({
  isSelected,
  enterAnim,
  selection,
  onPress,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const selectedAnim = useRef(new Animated.Value(isSelected ? 1 : 0)).current;
  const { onIn, onOut, pressScale } = usePressScale();
  const springAnim = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    springAnim.current = Animated.spring(selectedAnim, {
      ...SPRING_CONFIG,
      toValue: isSelected ? 1 : 0,
    });
    springAnim.current.start();

    return () => {
      springAnim.current?.stop();
    };
  }, [isSelected]); // eslint-disable-line react-hooks/exhaustive-deps

  const enterAnimStyle = useMemo(
    () => ({
      opacity: enterAnim,
      transform: [
        { scale: pressScale },
        {
          translateY: enterAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [rs.verticalScale(20), 0],
          }),
        },
      ],
    }),
    [enterAnim, pressScale],
  );

  const containerStyle = useMemo(
    () => ({
      borderColor: selectedAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [Colors.tabBorder, Colors.gold],
      }),
      backgroundColor: selectedAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [Colors.courseBg1, Colors.courseBg2],
      }),
      shadowColor: Colors.gold,
      shadowOpacity: selectedAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.28],
      }) as unknown as number,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: 0 },
      elevation: isSelected ? 6 : 0,
    }),
    [isSelected, selectedAnim, Colors],
  );

  const textStyle = useMemo(
    () => ({
      color: selectedAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [Colors.textPrimary, Colors.gold],
      }),
    }),
    [selectedAnim, Colors],
  );

  const iconScaleStyle = useMemo(
    () => ({
      transform: [
        {
          scale: selectedAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 1.15],
          }),
        },
      ],
    }),
    [selectedAnim],
  );

  const checkStyle = useMemo(
    () => ({
      opacity: selectedAnim,
      transform: [{ scale: selectedAnim }],
    }),
    [selectedAnim],
  );

  const slug = resolveSlug(selection);
  const icon = ICON_MAP[slug] ?? ICON_MAP.default;

  return (
    <Animated.View style={enterAnimStyle}>
      <TouchableWithoutFeedback
        onPress={onPress}
        onPressIn={onIn}
        onPressOut={onOut}
      >
        <Animated.View style={[styles.wrap, containerStyle]}>
          <View style={styles.iconRing}>
            <Animated.View style={iconScaleStyle}>
              <Icon
                iconFamily={icon.family}
                name={icon.name}
                size={rs.font(16)}
                color={Colors.gold}
              />
            </Animated.View>
          </View>
          <View style={styles.textWrap}>
            <Animated.Text style={[styles.name, textStyle]}>
              {selection.title}
            </Animated.Text>
          </View>
          <Animated.View style={[styles.check, checkStyle]}>
            <CheckIcon s={rs.font(18)} c={Colors.bgDeep} />
          </Animated.View>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Animated.View>
  );
};

export default SelectionCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: rs.moderateScale(16),
      borderWidth: 1.5,
      paddingVertical: rs.verticalScale(16),
      paddingHorizontal: rs.scale(16),
      marginBottom: rs.verticalScale(12),
      gap: rs.scale(14),
    },
    iconRing: {
      width: rs.scale(44),
      height: rs.scale(44),
      borderRadius: rs.scale(22),
      backgroundColor: Colors.courseBgR,
      borderWidth: 1,
      borderColor: Colors.courseBorderR,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textWrap: { flex: 1 },
    name: {
      fontSize: rs.font(16),
      fontFamily: Fonts.SemiBold,
      marginBottom: rs.verticalScale(2),
    },
    desc: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    check: {
      width: rs.scale(26),
      height: rs.scale(26),
      borderRadius: rs.scale(13),
      backgroundColor: Colors.gold,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
