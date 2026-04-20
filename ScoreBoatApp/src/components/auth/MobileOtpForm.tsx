import {
  Animated,
  Easing,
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
import { useAuth, useTheme, useToast } from '../../hooks';
import { Controller, useForm } from 'react-hook-form';
import { MobileForm, mobileSchema } from '../../screens/auth';
import { yupResolver } from '@hookform/resolvers/yup';
import { ERRORS, getApiError, rs } from '../../utils';
import { AppButton, AppInput, Icon } from '../ui';
import { AppColors, Fonts } from '../../constants';
import {
  EMPTY_OTP,
  MobileStep,
  OTP_LENGTH,
  OTPStatus,
  RESEND_COUNTDOWN,
} from './constants';
import OTPInput from '../ui/OTPInput/OTPInput';

const MobileOtpForm: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { verifyMobileOtp, resendMobileOtp, requestMobileOtp, isLoading } =
    useAuth();
  const { toast } = useToast();

  const [step, setStep] = useState<MobileStep>('number');
  const [mobile, setMobile] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [status, setStatus] = useState<OTPStatus>('idle');
  const [otpCode, setOtpCode] = useState<string[]>(EMPTY_OTP);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const stepFade = useRef(new Animated.Value(1)).current;
  const slideAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mobileForm = useForm<MobileForm>({
    resolver: yupResolver(mobileSchema),
    defaultValues: { mobile: '' },
    mode: 'all',
  });

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
      slideAnimRef.current?.stop();
    };
  }, []);

  const startCountdown = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setCountdown(RESEND_COUNTDOWN);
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

  const runStepTransition = useCallback(
    (toSlide: number, onMid: () => void) => {
      slideAnimRef.current?.stop();
      slideAnimRef.current = Animated.timing(stepFade, {
        toValue: 0,
        duration: 140,
        useNativeDriver: true,
      });

      slideAnimRef.current.start(() => {
        slideAnimRef.current = Animated.timing(slideAnim, {
          toValue: toSlide,
          duration: toSlide === 0 ? 260 : 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        });

        slideAnimRef.current.start(() => {
          onMid();
          slideAnimRef.current = Animated.timing(stepFade, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          });
          slideAnimRef.current.start();
        });
      });
    },
    [slideAnim, stepFade],
  );

  const goToOtp = useCallback(() => {
    runStepTransition(-rs.screenWidth, () => setStep('otp'));
  }, [runStepTransition]);

  const goBack = useCallback(() => {
    runStepTransition(0, () => {
      setStep('number');
      setOtpCode(EMPTY_OTP());
    });
  }, [runStepTransition]);

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      const error = getApiError(err);
      toast.error(error?.userMessage ?? fallback);
    },
    [toast],
  );

  const handleSendOtp = useCallback(
    async (data: MobileForm) => {
      try {
        const r = await requestMobileOtp({
          mobile: data.mobile,
          mobileCountryCode: '+91',
        });
        if (r?.success) {
          setMobile(data.mobile);
          goToOtp();
          startCountdown();
          toast.success(r.message ?? 'OTP sent to your mobile');
        }
      } catch (err: unknown) {
        handleApiError(err, ERRORS.SEND_FAILED.message);
      }
    },
    [requestMobileOtp, goToOtp, startCountdown, toast, handleApiError],
  );

  const handleVerifyOtp = useCallback(
    async (code?: string) => {
      const otp = code ?? otpCode.join('');
      if (otp.length < OTP_LENGTH || otpCode.includes('')) {
        toast.warning('Please enter all 6 digits');
        return;
      }
      try {
        const r = await verifyMobileOtp({
          mobile,
          otp,
          mobileCountryCode: '+91',
        });
        if (r?.success) {
          setStatus('success');
          toast.success(r.message ?? 'OTP verified successfully.');
        }
      } catch (err: unknown) {
        const error = getApiError(err);
        setStatus('error');
        if (error?.code === ERRORS.OTP_EXPIRED.code) {
          setOtpCode(EMPTY_OTP());
        }
        toast.error(error?.userMessage ?? ERRORS.VERIFY_FAILED.message);
        statusTimerRef.current = setTimeout(() => setStatus('idle'), 1500);
      }
    },
    [otpCode, mobile, verifyMobileOtp, toast],
  );

  const handleResend = useCallback(async () => {
    if (countdown > 0 || isLoading) return;
    setOtpCode(EMPTY_OTP());
    setStatus('idle');
    try {
      const r = await resendMobileOtp({ mobile, mobileCountryCode: '+91' });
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
    mobile,
    resendMobileOtp,
    startCountdown,
    toast,
    handleApiError,
  ]);

  const otpValue = useMemo(() => otpCode.join(''), [otpCode]);
  const isComplete = useMemo(
    () => otpValue.length === OTP_LENGTH && !otpCode.includes(''),
    [otpValue, otpCode],
  );

  const resendDisabled = countdown > 0 || isLoading;

  const verifyDisabled = useMemo(
    () => isLoading || !isComplete || status === 'success',
    [isLoading, isComplete, status],
  );

  return (
    <Animated.View style={[styles.container, { opacity: stepFade }]}>
      {step === 'number' ? (
        <View>
          <Controller
            control={mobileForm.control}
            name="mobile"
            render={({ field: { onChange, value } }) => (
              <AppInput
                label="Mobile number"
                keyboardType="phone-pad"
                maxLength={10}
                returnKeyType="done"
                value={value}
                onChangeText={onChange}
                prefix="+91"
                error={mobileForm.formState.errors.mobile?.message}
              />
            )}
          />
          <Text style={styles.hint}>
            A 6-digit OTP will be sent via WhatsApp or SMS
          </Text>
          <AppButton
            label="Send OTP"
            onPress={mobileForm.handleSubmit(handleSendOtp)}
            loading={isLoading}
            disabled={isLoading}
          />
        </View>
      ) : (
        <View>
          <TouchableOpacity
            style={styles.backRow}
            onPress={goBack}
            activeOpacity={0.7}
          >
            <Icon
              name="arrow-back-outline"
              iconFamily="Ionicons"
              color={Colors.gold}
              size={rs.font(14)}
              styles={styles.backArrow}
            />
            <Text style={styles.backText}>Change number</Text>
          </TouchableOpacity>

          <Text style={styles.otpTo}>
            Sent to <Text style={styles.otpMobile}>+91 {mobile}</Text>
          </Text>

          <OTPInput
            handleVerify={handleVerifyOtp}
            status={status}
            onChangeStatus={setStatus}
            onSetDigits={setOtpCode}
            digits={otpCode}
          />

          <View style={styles.btnCon}>
            <AppButton
              label="Verify & Sign In"
              onPress={() => handleVerifyOtp()}
              loading={isLoading}
              disabled={verifyDisabled}
            />
          </View>

          <TouchableOpacity
            style={[styles.resendRow, resendDisabled && styles.opacity]}
            onPress={handleResend}
            disabled={resendDisabled}
            activeOpacity={0.75}
          >
            <Text style={styles.resendText}>
              {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );
};

export default MobileOtpForm;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    container: {
      paddingTop: rs.verticalScale(2),
    },
    hint: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(-4),
      marginBottom: rs.verticalScale(18),
      paddingLeft: rs.scale(4),
    },
    backRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      marginBottom: rs.verticalScale(12),
    },
    backArrow: {
      marginBottom: rs.moderateScale(2.3),
    },
    backText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Medium,
      color: Colors.gold,
    },
    otpTo: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      marginBottom: rs.verticalScale(16),
    },
    otpMobile: {
      fontFamily: Fonts.SemiBold,
      color: Colors.textPrimary,
    },
    btnCon: {
      marginTop: rs.verticalScale(22),
    },
    resendRow: {
      alignSelf: 'center',
      marginTop: rs.verticalScale(16),
      paddingVertical: rs.verticalScale(6),
    },
    resendText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
      textAlign: 'center',
    },
    opacity: {
      opacity: 0.4,
    },
  });
