import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import React, { FC, useCallback, useEffect, useMemo, useRef } from 'react';
import { useGoogleSignIn, usePressScale, useTheme } from '../../hooks';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import { GoogleIcon } from '../../assets/icons';

interface GoogleSignInButtonProps {
  disabled?: boolean;
  onSuccess?: () => void;
  onError?: (msg: string) => void;
}

const GoogleSignInButton: FC<GoogleSignInButtonProps> = ({
  disabled = false,
  onError,
  onSuccess,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { signIn, isLoading } = useGoogleSignIn();
  const { onIn, onOut, pressScale } = usePressScale();
  const enterAnim = useRef(new Animated.Value(0)).current;

  const isDisabled = disabled || isLoading;

  useEffect(() => {
    const animated = Animated.timing(enterAnim, {
      toValue: 1,
      duration: 320,
      delay: 80,
      useNativeDriver: true,
    });

    animated.start();

    return () => animated.stop();
  }, [enterAnim]);

  const handlePress = useCallback(async () => {
    if (isDisabled) return;
    try {
      const result = await signIn();
      if (result?.success) {
        onSuccess?.();
      } else if (result?.error) {
        onError?.(result.error);
      }
    } catch {
      onError?.('An unexpected error occurred. Please try again.');
    }
  }, [isDisabled, signIn, onSuccess, onError]);

  const handlePressIn = useCallback(() => {
    if (!isDisabled) onIn();
  }, [isDisabled, onIn]);

  const gradientColors = useMemo(
    () => (isDisabled ? Colors.gradientNavyDeep : Colors.gradientDarkElevated),
    [isDisabled, Colors.gradientNavyDeep, Colors.gradientDarkElevated],
  );

  const labelStyle = useMemo(
    () => [styles.label, isDisabled && styles.labelDisabled],
    [styles.label, styles.labelDisabled, isDisabled],
  );

  const btnStyle = useMemo(
    () => [styles.btn, isDisabled && styles.btnDisabled],
    [styles.btn, styles.btnDisabled, isDisabled],
  );

  return (
    <Animated.View
      style={[{ opacity: enterAnim, transform: [{ scale: pressScale }] }]}
    >
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={onOut}
        activeOpacity={1}
        disabled={isDisabled}
        accessible
        accessibilityRole="button"
        accessibilityLabel={
          isLoading ? 'Signing in with Google' : 'Continue with Google'
        }
        accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={btnStyle}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.gold} />
          ) : (
            <GoogleIcon s={rs.scale(18)} />
          )}
          <Text style={labelStyle}>
            {isLoading ? 'Signing in with Google…' : 'Continue with Google'}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default GoogleSignInButton;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    btn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.scale(10),
      height: rs.verticalScale(52),
      borderRadius: rs.moderateScale(14),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.15,
      shadowRadius: rs.scale(8),
      shadowOffset: { width: 0, height: rs.verticalScale(2) },
    },
    btnDisabled: { opacity: 0.5 },
    label: {
      fontSize: rs.font(14),
      fontFamily: Fonts.SemiBold,
      color: Colors.textPrimary,
      marginTop: rs.verticalScale(4),
    },
    labelDisabled: { color: Colors.textMuted },
  });
