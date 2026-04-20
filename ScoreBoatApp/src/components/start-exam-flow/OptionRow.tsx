import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { usePressScale, useTheme } from '../../hooks';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import { CheckIcon, CloseIcon } from '../../assets/icons';

interface Props {
  letter: string;
  text: string;
  state: 'idle' | 'selected' | 'correct' | 'wrong';
  onPress: () => void;
  disabled: boolean;
  flashAnim: Animated.Value;
  accentColor: string;
}

const OptionRow: FC<Props> = ({
  letter,
  text,
  state,
  onPress,
  disabled,
  flashAnim,
  accentColor,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { onIn, onOut, pressScale } = usePressScale();
  const selAnim = useRef(
    new Animated.Value(state === 'selected' ? 1 : 0),
  ).current;

  useEffect(() => {
    const animated = Animated.timing(selAnim, {
      toValue: state !== 'idle' ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    });

    animated.start();

    return () => animated.stop();
  }, [state, selAnim]);

  const getColors = () => {
    switch (state) {
      case 'correct':
        return {
          border: Colors.success,
          bg: Colors.successBgF,
          letter: Colors.success,
        };
      case 'wrong':
        return {
          border: Colors.error,
          bg: Colors.errorBgF,
          letter: Colors.error,
        };
      case 'selected':
        return {
          border: accentColor,
          bg: accentColor + '14',
          letter: Colors.textPrimary,
        };
      default:
        return {
          border: Colors.tabBorder,
          bg: 'transparent',
          letter: Colors.textMuted,
        };
    }
  };

  const clr = getColors();

  const borderColor = selAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.tabBorder, clr.border],
  });
  const bgColor = selAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['transparent', clr.bg],
  });

  const correctFlash =
    state === 'correct'
      ? flashAnim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [clr.bg, Colors.backBorder, clr.bg],
        })
      : bgColor;

  return (
    <Animated.View
      style={[
        styles.outer,
        {
          borderColor,
          backgroundColor: state === 'correct' ? correctFlash : bgColor,
        },
      ]}
    >
      <Animated.View style={{ transform: [{ scale: pressScale }] }}>
        <TouchableOpacity
          onPress={onPress}
          onPressIn={() => !disabled && onIn()}
          onPressOut={onOut}
          disabled={disabled}
          activeOpacity={1}
          style={styles.inner}
        >
          <View
            style={[
              styles.letterBadge,
              {
                backgroundColor: clr.letter + '22',
                borderColor: clr.letter + '55',
              },
            ]}
          >
            <Text style={[styles.letter, { color: clr.letter }]}>{letter}</Text>
          </View>
          <Text
            style={[
              styles.text,
              (state === 'correct' || state === 'wrong') && styles.textRevealed,
            ]}
          >
            {text}
          </Text>
          {state === 'correct' && (
            <CheckIcon
              s={rs.font(18)}
              c={Colors.success}
              styles={styles.resultIcon}
            />
          )}
          {state === 'wrong' && (
            <CloseIcon
              s={rs.font(18)}
              c={Colors.error}
              styles={styles.resultIcon}
            />
          )}
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
};

export default OptionRow;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    outer: {
      borderRadius: rs.moderateScale(14),
      borderWidth: 1.5,
      marginBottom: rs.verticalScale(10),
      overflow: 'hidden',
    },
    inner: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(13),
      gap: rs.scale(12),
    },
    letterBadge: {
      width: rs.scale(30),
      height: rs.scale(30),
      borderRadius: rs.scale(9),
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    letter: { fontSize: rs.font(13), fontFamily: Fonts.Bold },
    text: {
      flex: 1,
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      lineHeight: rs.font(20),
    },
    textRevealed: { fontFamily: Fonts.SemiBold, color: Colors.textPrimary },
    resultIcon: {
      flexShrink: 0,
    },
  });
