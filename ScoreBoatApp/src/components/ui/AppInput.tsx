import {
  Animated,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import React, {
  forwardRef,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import Icon from './Icon';
import { WaringIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface AppInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string | null;
  leftIcon?: ReactNode;
  isPassword?: boolean;
  value?: string;
  onChangeText?: (v: string) => void;
  containerStyle?: ViewStyle;
  prefix?: string;
  inputProps?: Omit<TextInputProps, 'value' | 'onChangeText' | 'style'>;
}

const AppInput = forwardRef<TextInput, AppInputProps>(
  (
    {
      label,
      error,
      leftIcon,
      isPassword = false,
      value = '',
      onChangeText,
      containerStyle,
      prefix,
      inputProps,
      ...rest
    },
    ref,
  ) => {
    const { Colors } = useTheme();
    const s = useMemo(() => getStyles(Colors), [Colors]);
    const [focused, setFocused] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const hasValue = (value ?? '').length > 0;
    const isFloating = focused || hasValue;

    const labelAnim = useRef(new Animated.Value(hasValue ? 1 : 0)).current;
    const focusAnim = useRef(new Animated.Value(0)).current;
    const shakeAnim = useRef(new Animated.Value(0)).current;
    const errorFade = useRef(new Animated.Value(0)).current;

    const labelAnimRef = useRef<Animated.CompositeAnimation | null>(null);
    const focusAnimRef = useRef<Animated.CompositeAnimation | null>(null);
    const errorAnimRef = useRef<Animated.CompositeAnimation | null>(null);

    useEffect(() => {
      labelAnimRef.current?.stop();
      labelAnimRef.current = Animated.timing(labelAnim, {
        toValue: isFloating ? 1 : 0,
        duration: 170,
        useNativeDriver: false,
      });
      labelAnimRef.current.start();

      return () => {
        labelAnimRef.current?.stop();
      };
    }, [isFloating, labelAnim]);

    useEffect(() => {
      focusAnimRef.current?.stop();
      focusAnimRef.current = Animated.timing(focusAnim, {
        toValue: focused ? 1 : 0,
        duration: 190,
        useNativeDriver: false,
      });
      focusAnimRef.current.start();

      return () => {
        focusAnimRef.current?.stop();
      };
    }, [focused, focusAnim]);

    useEffect(() => {
      errorAnimRef.current?.stop();

      if (error) {
        errorAnimRef.current = Animated.parallel([
          Animated.timing(errorFade, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(shakeAnim, {
              toValue: 9,
              duration: 55,
              useNativeDriver: true,
            }),
            Animated.timing(shakeAnim, {
              toValue: -7,
              duration: 55,
              useNativeDriver: true,
            }),
            Animated.timing(shakeAnim, {
              toValue: 5,
              duration: 45,
              useNativeDriver: true,
            }),
            Animated.timing(shakeAnim, {
              toValue: -3,
              duration: 40,
              useNativeDriver: true,
            }),
            Animated.timing(shakeAnim, {
              toValue: 0,
              duration: 35,
              useNativeDriver: true,
            }),
          ]),
        ]);
      } else {
        errorAnimRef.current = Animated.timing(errorFade, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        });
      }

      errorAnimRef.current.start();

      return () => {
        errorAnimRef.current?.stop();
      };
    }, [error, shakeAnim, errorFade]);

    const borderColor = useMemo(
      () =>
        focusAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [
            error ? Colors.error : Colors.borderIdle,
            error ? Colors.error : Colors.gold,
          ],
        }),
      [focusAnim, error, Colors.error, Colors.borderIdle, Colors.gold],
    );

    const labelTop = useMemo(
      () =>
        labelAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [rs.verticalScale(18), -rs.verticalScale(10)],
        }),
      [labelAnim],
    );

    const labelFontSize = useMemo(
      () =>
        labelAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [rs.font(14.5), rs.font(11)],
        }),
      [labelAnim],
    );

    const labelColor = useMemo(
      () =>
        labelAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [
            Colors.textMuted,
            error ? Colors.error : focused ? Colors.gold : Colors.textSecondary,
          ],
        }),
      [
        labelAnim,
        error,
        focused,
        Colors.textMuted,
        Colors.error,
        Colors.gold,
        Colors.textSecondary,
      ],
    );

    const leftPad = useMemo(
      () => (leftIcon || prefix ? rs.scale(0) : rs.scale(14)),
      [leftIcon, prefix],
    );

    const labelLeft = useMemo(
      () => (leftIcon ? rs.scale(44) : rs.scale(14)),
      [leftIcon],
    );

    const handleFocus = useCallback(() => setFocused(true), []);
    const handleBlur = useCallback(() => setFocused(false), []);
    const togglePass = useCallback(() => setShowPass(p => !p), []);

    return (
      <Animated.View
        style={[
          s.wrapper,
          { transform: [{ translateX: shakeAnim }] },
          containerStyle,
        ]}
      >
        <Animated.View style={[s.box, { borderColor }]}>
          {leftIcon && <View style={s.leftSlot}>{leftIcon}</View>}

          <Animated.Text
            style={[
              s.floatLabel,
              {
                top: labelTop,
                fontSize: labelFontSize,
                color: labelColor,
                left: labelLeft,
                backgroundColor: Colors.bgInput,
              },
            ]}
            pointerEvents="none"
          >
            {label}
          </Animated.Text>
          {prefix && <Text style={s.prefix}>{prefix}</Text>}
          <TextInput
            ref={ref}
            style={[s.input, { paddingLeft: leftPad }]}
            value={value}
            onChangeText={onChangeText}
            onFocus={handleFocus}
            onBlur={handleBlur}
            secureTextEntry={isPassword && !showPass}
            placeholderTextColor="transparent"
            selectionColor={Colors.gold}
            cursorColor={Colors.gold}
            {...inputProps}
            {...rest}
          />

          {isPassword && (
            <TouchableOpacity
              style={s.eyeBtn}
              onPress={togglePass}
              activeOpacity={0.7}
            >
              <Icon
                name={showPass ? 'eye' : 'eye-off'}
                iconFamily="Ionicons"
                size={rs.font(15)}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          )}
        </Animated.View>

        <Animated.View style={[s.errorContainer, { opacity: errorFade }]}>
          {error ? (
            <>
              <WaringIcon
                s={rs.font(10)}
                c={Colors.error}
                styles={{ marginRight: rs.scale(4) }}
              />
              <Text style={s.errorMsg}>{error}</Text>
            </>
          ) : null}
        </Animated.View>
      </Animated.View>
    );
  },
);

AppInput.displayName = 'AppInput';
export default AppInput;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrapper: {
      marginBottom: rs.verticalScale(2),
    },
    box: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.bgInput,
      borderWidth: 1.5,
      borderRadius: rs.moderateScale(14),
      minHeight: rs.verticalScale(58),
      overflow: 'visible',
    },
    leftSlot: {
      width: rs.scale(44),
      alignItems: 'center',
      justifyContent: 'center',
      paddingLeft: rs.scale(2),
    },
    floatLabel: {
      position: 'absolute',
      fontFamily: Fonts.Regular,
      paddingHorizontal: rs.scale(3),
      zIndex: 10,
    },
    input: {
      flex: 1,
      color: Colors.textPrimary,
      fontFamily: Fonts.Regular,
      fontSize: rs.font(15),
      paddingRight: rs.scale(14),
    },
    eyeBtn: {
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(12),
      justifyContent: 'center',
    },
    errorContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: rs.verticalScale(3),
      minHeight: rs.verticalScale(18),
    },
    errorMsg: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.error,
      paddingLeft: rs.scale(2),
    },
    prefix: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      paddingLeft: rs.scale(14),
      paddingRight: rs.scale(6),
    },
  });
