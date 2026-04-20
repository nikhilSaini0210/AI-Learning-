import { Text, Animated, StyleSheet } from 'react-native';
import React, { FC, useMemo } from 'react';
import { AppColors, Fonts } from '../../../constants';
import { rs } from '../../../utils';
import BlinkCursor from './BlinkCursor';
import { BOX_SIZE } from '../constants';
import { useTheme } from '../../../hooks';

interface OtpBoxProps {
  digit: string;
  isFocused: boolean;
  isError: boolean;
  isSuccess: boolean;
  index: number;
  scaleAnim: Animated.Value;
  shakeAnim: Animated.Value;
}

const OtpBox: FC<OtpBoxProps> = ({
  digit,
  isFocused,
  isError,
  isSuccess,
  scaleAnim,
  shakeAnim,
}) => {
  const { Colors } = useTheme();
  const box = useMemo(() => getStyles(Colors), [Colors]);
  const hasDigit = digit.length > 0;

  const borderColor = useMemo(() => {
    if (isError) return Colors.error;
    if (isSuccess) return Colors.success;
    if (isFocused) return Colors.gold;
    if (hasDigit) return Colors.navyLight;
    return Colors.tabBorder;
  }, [isError, isSuccess, isFocused, hasDigit, Colors]);

  const bgColor = useMemo(() => {
    if (isError) return Colors.errorsBg;
    if (isSuccess) return Colors.successBg;
    if (isFocused) return Colors.bgInputFocus;
    return Colors.bgInput;
  }, [isError, isSuccess, isFocused, Colors]);

  const shadowColor = useMemo(() => {
    if (isError) return Colors.error;
    if (isSuccess) return Colors.success;
    if (isFocused) return Colors.gold;
    return 'transparent';
  }, [isError, isSuccess, isFocused, Colors]);

  const shadowOpacity = useMemo(
    () => (isFocused || isError || isSuccess ? 0.45 : 0),
    [isFocused, isError, isSuccess],
  );

  const elevation = useMemo(
    () => (isFocused && !isError ? 4 : 0),
    [isFocused, isError],
  );

  const digitStyle = useMemo(
    () => [
      box.digit,
      isError && { color: Colors.error },
      isSuccess && { color: Colors.success },
    ],
    [box.digit, isError, isSuccess, Colors.error, Colors.success],
  );

  const animatedStyle = useMemo(
    () => [
      box.wrap,
      {
        transform: [{ scale: scaleAnim }, { translateX: shakeAnim }],
        borderColor,
        backgroundColor: bgColor,
        shadowColor,
        shadowOpacity,
        shadowRadius: rs.scale(8),
        shadowOffset: { width: 0, height: 0 },
        elevation,
      },
    ],
    [
      box.wrap,
      scaleAnim,
      shakeAnim,
      borderColor,
      bgColor,
      shadowColor,
      shadowOpacity,
      elevation,
    ],
  );

  const content = useMemo(() => {
    if (hasDigit) return <Text style={digitStyle}>{digit}</Text>;
    if (isFocused) return <BlinkCursor />;
    return null;
  }, [hasDigit, isFocused, digit, digitStyle]);

  return <Animated.View style={animatedStyle}>{content}</Animated.View>;
};

export default OtpBox;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      width: BOX_SIZE,
      height: BOX_SIZE,
      borderRadius: rs.moderateScale(12),
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    digit: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      lineHeight: rs.font(28),
    },
  });
