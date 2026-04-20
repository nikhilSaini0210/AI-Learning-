import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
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
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { OTP_DEFAULT_LENGTH, OtpSectionProps } from './constants';
import OTPInput from '../ui/OTPInput/OTPInput';
import { WaringIcon } from '../../assets/icons';
import { useMessageStatus, useTheme } from '../../hooks';

const RESEND_COUNTDOWN = 60;

export const OtpSection: FC<OtpSectionProps> = ({
  length = OTP_DEFAULT_LENGTH,
  status = 'idle',
  onChange,
  onChangeStatus,
  onResend,
  resendLabel,
  isSent = false,
  loading = false,
  error,
}) => {
  const { Colors } = useTheme();
  const otp = useMemo(() => getStyles(Colors), [Colors]);
  const [digits, setDigits] = useState<string[]>(Array(length).fill(''));
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const errorFade = useRef(new Animated.Value(0)).current;
  const { clearMessageStatus } = useMessageStatus();

  useEffect(() => {
    if (error) {
      Animated.timing(errorFade, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(errorFade, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  }, [error, errorFade]);

  const handleChange = useCallback(
    (t: string[]) => {
      setDigits(t);
      const cleaned = t.join('');
      onChange(cleaned);
    },
    [onChange],
  );

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  const startCountdown = useCallback(() => {
    setCountdown(RESEND_COUNTDOWN);
    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    clearMessageStatus();
    if (isSent) {
      startCountdown();
    }
  }, [clearMessageStatus, isSent, startCountdown]);

  const onResentOtp = useCallback(() => {
    if (countdown > 0 || loading) return;
    handleChange(Array(length).fill(''));
    if (onResend) {
      startCountdown();
      onResend();
    }
  }, [countdown, handleChange, length, loading, onResend, startCountdown]);

  return (
    <View>
      <OTPInput
        digits={digits}
        onSetDigits={handleChange}
        status={status}
        onChangeStatus={onChangeStatus}
        length={length}
      />

      <Animated.View style={[otp.errorContainer, { opacity: errorFade }]}>
        {error ? (
          <>
            <WaringIcon
              s={rs.font(10)}
              c={Colors.error}
              styles={{ marginRight: rs.scale(4) }}
            />

            <Text style={otp.errorMsg}>{error}</Text>
          </>
        ) : null}
      </Animated.View>

      {onResend && (
        <View style={otp.resendRow}>
          <Text style={otp.resendLabel}>
            {resendLabel ?? "Didn't receive it?"}
          </Text>
          <TouchableOpacity
            onPress={onResentOtp}
            disabled={countdown > 0 || loading}
            style={[(countdown > 0 || loading) && otp.opacity]}
            activeOpacity={0.7}
          >
            <Text style={otp.resendBtn}>
              {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    resendRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: rs.scale(5),
      marginTop: rs.verticalScale(14),
    },
    resendLabel: {
      fontSize: rs.font(12.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    resendBtn: {
      fontSize: rs.font(12.5),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
      textDecorationLine: 'underline',
    },
    opacity: {
      opacity: 0.4,
    },
    errorContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: rs.verticalScale(3),
      marginLeft: rs.moderateScale(10),
      minHeight: rs.verticalScale(18),
    },
    errorMsg: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.error,
      paddingLeft: rs.scale(2),
    },
  });
