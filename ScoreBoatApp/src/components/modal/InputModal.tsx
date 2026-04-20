import {
  ActivityIndicator,
  Animated,
  Easing,
  Keyboard,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  InputModalProps,
  OTP_DEFAULT_LENGTH,
  SHEET_MAX_H,
  TOP_SAFE_GAP,
} from './constants';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import IconBubble from '../ui/IconBubble';
import AppInput from '../ui/AppInput';
import { OtpSection } from './OtpSection';
import { useKeyboardSheet, useMessageStatus, useTheme } from '../../hooks';

const InputModal: FC<InputModalProps> = ({
  visible,
  mode,
  inputType,
  title,
  subtitle,
  icon,
  inputLabel = 'Enter value',
  inputProps,
  value: externalValue,
  onChangeText,
  isPassword = false,
  otpLength = OTP_DEFAULT_LENGTH,
  onResend,
  resendLabel,
  error,
  onConfirm,
  onClose,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
  status = 'idle',
  onChangeStatus,
  isSent = false,
}) => {
  const { Colors } = useTheme();
  const ms = useMemo(() => getStyles(Colors), [Colors]);
  const { modalLoading, modalMessage, modalStatus } = useMessageStatus();
  const [otpValue, setOtpValue] = useState('');
  const [inputValue, setInputValue] = useState('');

  const currentValue = mode === 'otp' ? otpValue : inputValue;

  const backdropAnim = useRef(new Animated.Value(0)).current;
  const sheetAnim = useRef(new Animated.Value(rs.screenHeight)).current;
  const iconAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(-rs.verticalScale(12))).current;

  const footerAnim = useRef(new Animated.Value(0)).current;
  const footerSlide = useRef(new Animated.Value(rs.verticalScale(16))).current;

  useEffect(() => {
    if (visible) {
      setOtpValue('');
      setInputValue('');

      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
      Animated.stagger(60, [
        Animated.spring(iconAnim, {
          toValue: 1,
          friction: 6,
          tension: 90,
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.timing(titleAnim, {
            toValue: 1,
            duration: 280,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(titleSlide, {
            toValue: 0,
            duration: 280,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(footerAnim, {
            toValue: 1,
            duration: 260,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(footerSlide, {
            toValue: 0,
            duration: 260,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]).start();
      Animated.spring(sheetAnim, {
        toValue: 0,
        friction: 9,
        tension: 75,
        useNativeDriver: false,
      }).start();
    } else {
      Keyboard.dismiss();
      iconAnim.setValue(0);
      titleAnim.setValue(0);
      titleSlide.setValue(-rs.verticalScale(12));
      footerAnim.setValue(0);
      footerSlide.setValue(rs.verticalScale(16));

      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start();
      Animated.timing(sheetAnim, {
        toValue: rs.screenHeight,
        duration: 280,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }
  }, [
    backdropAnim,
    footerAnim,
    footerSlide,
    iconAnim,
    sheetAnim,
    titleAnim,
    titleSlide,
    visible,
  ]);

  const { keyboardAnim, sheetMaxH } = useKeyboardSheet({
    sheetMaxH: SHEET_MAX_H,
    topSafeGap: TOP_SAFE_GAP,
    screenHeight: rs.screenHeight,
  });

  useEffect(() => {
    if (mode === 'otp' && otpValue.length === otpLength) {
      Keyboard.dismiss();
    }
  }, [otpValue, otpLength, mode]);

  const handleConfirm = useCallback(() => {
    if (loading) return;
    if (externalValue) {
      onConfirm(externalValue);
      return;
    }
    onConfirm(currentValue);
  }, [loading, externalValue, onConfirm, currentValue]);

  const handleOtpChange = useCallback((v: string) => {
    setOtpValue(v);
  }, []);

  const canConfirm =
    mode === 'otp'
      ? otpValue.length === otpLength
      : externalValue
      ? externalValue
      : currentValue.trim().length > 0;

  const errMsg = modalStatus === 'error' ? modalMessage : error ? error : '';

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={ms.root} pointerEvents="box-none">
        <TouchableWithoutFeedback
          onPress={() => {
            Keyboard.dismiss();
            onClose();
          }}
        >
          <Animated.View style={[ms.backdrop, { opacity: backdropAnim }]} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[
            ms.sheet,
            {
              maxHeight: sheetMaxH,
              bottom: keyboardAnim,
              transform: [{ translateY: sheetAnim }],
            },
          ]}
          onTouchStart={Keyboard.dismiss}
        >
          <LinearGradient
            colors={Colors.gradientGoldHighlight}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={ms.hairline}
          />

          <View style={ms.handle} />

          <View style={ms.body}>
            {icon && <IconBubble icon={icon} enterAnim={iconAnim} />}

            <Animated.View
              style={[
                ms.titleWrap,
                {
                  opacity: titleAnim,
                  transform: [{ translateY: titleSlide }],
                },
              ]}
            >
              <Text style={ms.title}>{title}</Text>
              {subtitle && <Text style={ms.subtitle}>{subtitle}</Text>}
            </Animated.View>

            <LinearGradient
              colors={Colors.gradientHeroLine}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={ms.divider}
            />

            {mode === 'input' ? (
              <AppInput
                label={inputLabel}
                value={externalValue ? externalValue : currentValue}
                editable={externalValue ? false : true}
                onChangeText={onChangeText ?? setInputValue}
                isPassword={isPassword}
                inputProps={inputProps}
                maxLength={inputType === 'mobile' ? 10 : undefined}
                keyboardType={
                  inputType === 'mobile'
                    ? 'phone-pad'
                    : inputType === 'email'
                    ? 'email-address'
                    : 'default'
                }
                error={errMsg}
                prefix={inputType === 'mobile' ? '+91' : undefined}
              />
            ) : (
              <OtpSection
                length={otpLength}
                status={modalStatus ?? status}
                onChangeStatus={onChangeStatus ? onChangeStatus : () => {}}
                onChange={handleOtpChange}
                onResend={onResend}
                resendLabel={resendLabel}
                isSent={isSent}
                loading={loading || modalLoading}
                error={errMsg}
              />
            )}
          </View>

          <Animated.View
            style={[
              ms.footer,
              {
                opacity: footerAnim,
                transform: [{ translateY: footerSlide }],
              },
            ]}
          >
            <LinearGradient
              colors={Colors.gradientHeroLine}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={ms.footerLine}
            />

            <View style={ms.footerBtns}>
              <TouchableOpacity
                onPress={onClose}
                style={ms.cancelBtn}
                activeOpacity={0.7}
                disabled={loading}
              >
                <Text style={ms.cancelText}>{cancelLabel}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirm}
                activeOpacity={0.85}
                disabled={!canConfirm || loading || modalLoading}
                style={[
                  ms.confirmBtn,
                  (!canConfirm || loading || modalLoading) &&
                    ms.confirmBtnDisabled,
                ]}
              >
                <LinearGradient
                  colors={
                    canConfirm && !loading
                      ? Colors.buttonGradient
                      : Colors.gradientDisabled
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={ms.confirmGrad}
                >
                  {loading || modalLoading ? (
                    <ActivityIndicator size="small" color={Colors.bgDeep} />
                  ) : (
                    <Text
                      style={[ms.confirmText, !canConfirm && ms.confirmTextDim]}
                    >
                      {confirmLabel}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>

          <View style={{ height: rs.verticalScale(20) }} />
        </Animated.View>
      </View>
    </Modal>
  );
};

export default InputModal;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    root: {
      ...StyleSheet.absoluteFill,
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: Colors.backDropBg,
    },
    sheet: {
      position: 'absolute',
      left: 0,
      right: 0,
      backgroundColor: Colors.bgCard,
      borderTopLeftRadius: rs.moderateScale(28),
      borderTopRightRadius: rs.moderateScale(28),
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.45,
      shadowRadius: rs.scale(28),
      shadowOffset: { width: 0, height: -rs.verticalScale(6) },
      elevation: 28,
    },
    hairline: {
      height: rs.verticalScale(1.5),
    },
    handle: {
      alignSelf: 'center',
      width: rs.scale(40),
      height: rs.verticalScale(4),
      borderRadius: rs.scale(2),
      backgroundColor: Colors.tabBorder,
      marginTop: rs.verticalScale(10),
      marginBottom: rs.verticalScale(4),
    },
    body: {
      paddingHorizontal: rs.scale(22),
      paddingTop: rs.verticalScale(8),
      paddingBottom: rs.verticalScale(12),
    },
    titleWrap: {
      alignItems: 'center',
      marginBottom: rs.verticalScale(16),
    },
    title: {
      fontSize: rs.font(20),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      letterSpacing: rs.scale(0.1),
      textAlign: 'center',
    },
    subtitle: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      textAlign: 'center',
      marginTop: rs.verticalScale(5),
      lineHeight: rs.font(19),
    },
    divider: {
      height: rs.verticalScale(1),
      marginBottom: rs.verticalScale(20),
    },

    footer: { backgroundColor: Colors.bgCard },
    footerLine: { height: rs.verticalScale(1) },
    footerBtns: {
      flexDirection: 'row',
      gap: rs.scale(10),
      paddingHorizontal: rs.scale(18),
      paddingVertical: rs.verticalScale(16),
    },
    cancelBtn: {
      flex: 1,
      height: rs.verticalScale(52),
      borderRadius: rs.moderateScale(14),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
    },
    confirmBtn: {
      flex: 2,
      borderRadius: rs.moderateScale(14),
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.4,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
      elevation: 6,
    },
    confirmBtnDisabled: {
      shadowOpacity: 0,
      elevation: 0,
    },
    confirmGrad: {
      height: rs.verticalScale(52),
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
      letterSpacing: rs.scale(0.3),
    },
    confirmTextDim: {
      color: Colors.textMuted,
    },
  });
