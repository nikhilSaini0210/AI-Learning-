import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth, useTheme, useToast } from '../../hooks';
import { ERRORS, getApiError, replace, rs } from '../../utils';
import { AppButton } from '../../components/ui';
import { AppColors, Fonts } from '../../constants';
import { EMPTY_OTP, OTP_LENGTH, RESEND_COOLDOWN } from './contsants';
import { AuthCard, AuthHeader } from '../../components/auth';
import { AuthLayout } from '../../components/layout';
import { OTPStatus } from '../../components/ui/constants';
import OTPInput from '../../components/ui/OTPInput/OTPInput';
import { EmailOtpRouteProp, routes } from '../../navigation';
import { useRoute } from '@react-navigation/native';

const EmailOtpVerifyScreen: FC = () => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const route = useRoute<EmailOtpRouteProp>();
  const { email, flow } = route.params;

  const { loginVerifyOtp, verifyOtp, loginResendOtp, resendOtp, isLoading } =
    useAuth();
  const { toast } = useToast();

  const [digits, setDigits] = useState<string[]>(EMPTY_OTP);
  const [status, setStatus] = useState<OTPStatus>('idle');
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startCountdown = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setCountdown(RESEND_COOLDOWN);
    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          timerRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    startCountdown();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    };
  }, [startCountdown]);

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      const error = getApiError(err);
      toast.error(error?.userMessage ?? fallback);
    },
    [toast],
  );

  const handleVerify = useCallback(
    async (code?: string) => {
      const otp = code ?? digits.join('');
      if (otp.length < OTP_LENGTH || digits.includes('')) {
        toast.warning('Please enter all 6 digits');
        return;
      }

      try {
        const r =
          flow === 'login'
            ? await loginVerifyOtp({ email, otp })
            : await verifyOtp({ email, otp });

        if (r?.success) {
          setStatus('success');
          toast.success(r.message ?? 'OTP verified successfully.');
        }

        if (flow === 'forgot_password') {
          replace(routes.ResetPassword, { email });
        }
      } catch (err: unknown) {
        const error = getApiError(err);
        setStatus('error');
        if (error?.code === ERRORS.OTP_EXPIRED.code) {
          setDigits(EMPTY_OTP());
        }
        toast.error(error?.userMessage ?? ERRORS.VERIFY_FAILED.message);
        if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
        statusTimerRef.current = setTimeout(() => setStatus('idle'), 1500);
      }
    },
    [digits, email, flow, loginVerifyOtp, verifyOtp, toast],
  );

  const handleResend = useCallback(async () => {
    if (countdown > 0 || isLoading) return;
    setDigits(EMPTY_OTP());
    setStatus('idle');
    try {
      const r =
        flow === 'login'
          ? await loginResendOtp({ email })
          : await resendOtp({ email });

      if (r?.success) {
        startCountdown();
        toast.success(r.message ?? 'OTP resent successfully.');
      }
    } catch (err: unknown) {
      handleApiError(err, ERRORS.RESEND_FAILED.message);
    }
  }, [
    countdown,
    isLoading,
    flow,
    email,
    loginResendOtp,
    resendOtp,
    startCountdown,
    toast,
    handleApiError,
  ]);

  const isComplete = useMemo(
    () => digits.join('').length === OTP_LENGTH && !digits.includes(''),
    [digits],
  );

  const maskedEmail = useMemo(() => {
    if (!email) return '';
    const atIndex = email.indexOf('@');
    if (atIndex <= 0) return email;
    const user = email.slice(0, atIndex);
    const domain = email.slice(atIndex + 1);
    const visible = user.slice(0, 2);
    const masked = '*'.repeat(Math.max(0, user.length - 2));
    return `${visible}${masked}@${domain}`;
  }, [email]);

  const flowLabel = useMemo(() => {
    if (flow === 'login') return 'Sign in to ScoreBoat';
    if (flow === 'forgot_password') return 'Reset your password';
    return 'Verify OTP';
  }, [flow]);

  const resendDisabled = countdown > 0 || isLoading;

  const verifyDisabled = useMemo(
    () => isLoading || !isComplete || status === 'success',
    [isLoading, isComplete, status],
  );

  const handleVerifyPress = useCallback(() => handleVerify(), [handleVerify]);

  return (
    <AuthLayout>
      <AuthHeader
        flowLabel={flowLabel}
        maskedEmail={maskedEmail}
        iconName="mail-outline"
        subtitle={'We sent a 6-digit code to\n'}
      />
      <AuthCard>
        <View style={s.boxCon}>
          <OTPInput
            handleVerify={handleVerify}
            status={status}
            onChangeStatus={setStatus}
            onSetDigits={setDigits}
            digits={digits}
          />
        </View>

        <View style={s.verifyBtnWrap}>
          <AppButton
            label="Verify Code"
            onPress={handleVerifyPress}
            loading={isLoading}
            disabled={verifyDisabled}
          />
        </View>

        <View style={s.resendSection}>
          <View style={s.resendRow}>
            <Text style={s.resendLabel}>Didn't receive it? </Text>

            <TouchableOpacity
              onPress={handleResend}
              disabled={resendDisabled}
              activeOpacity={0.7}
              style={resendDisabled && s.disabledOpacity}
              accessibilityRole="button"
              accessibilityLabel={
                countdown > 0
                  ? `Resend OTP in ${countdown} seconds`
                  : 'Resend OTP'
              }
              accessibilityState={{ disabled: resendDisabled }}
            >
              <Text style={s.resendLink}>
                {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={s.spamNote}>
            Check your spam / junk folder if you don't see it.
          </Text>
        </View>
      </AuthCard>
    </AuthLayout>
  );
};

export default EmailOtpVerifyScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    boxCon: {
      marginVertical: rs.verticalScale(22),
    },

    verifyBtnWrap: {
      marginBottom: rs.verticalScale(24),
    },

    resendSection: {
      alignItems: 'center',
      gap: rs.verticalScale(8),
    },
    resendRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: rs.scale(6),
    },
    resendLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    resendTimerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
    },
    resendTimer: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Medium,
      color: Colors.gold,
    },
    resendLink: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },
    spamNote: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      textAlign: 'center',
    },
    disabledOpacity: {
      opacity: 0.4,
    },
  });
