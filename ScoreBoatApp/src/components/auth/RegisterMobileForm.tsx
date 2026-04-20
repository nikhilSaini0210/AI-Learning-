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
import { AppButton, AppInput, CheckBox, Icon } from '../ui';
import { MobileRegisterForm, mobileRegisterSchema } from '../../screens/auth';
import { yupResolver } from '@hookform/resolvers/yup';
import { ERRORS, getApiError, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { OTP_LENGTH, OTPStatus } from './constants';
import OTPInput from '../ui/OTPInput/OTPInput';

type MobileStep = 'number' | 'otp';
const RESEND_COUNTDOWN = 60;

const RegisterMobileForm: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { verifyMobileOtp, resendMobileOtp, registerWithMobile, isLoading } =
    useAuth();

  const { toast } = useToast();
  const [mobile, setMobile] = useState('');
  const [countdown, setCountdown] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const stepFade = useRef(new Animated.Value(1)).current;

  const [step, setStep] = useState<MobileStep>('number');

  const [status, setStatus] = useState<OTPStatus>('idle');
  const [otpCode, setOtpCode] = useState<string[]>(Array(OTP_LENGTH).fill(''));

  const mobileForm = useForm<MobileRegisterForm>({
    resolver: yupResolver(mobileRegisterSchema),
    defaultValues: { mobile: '', username: '', isAcceptPrivacy: true },
    mode: 'all',
  });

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

  const goToOtp = useCallback(() => {
    Animated.timing(stepFade, {
      toValue: 0,
      duration: 140,
      useNativeDriver: true,
    }).start(() => {
      Animated.timing(slideAnim, {
        toValue: -rs.screenWidth,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        setStep('otp');
        Animated.timing(stepFade, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }).start();
      });
    });
  }, [slideAnim, stepFade]);

  const goBack = useCallback(() => {
    Animated.timing(stepFade, {
      toValue: 0,
      duration: 140,
      useNativeDriver: true,
    }).start(() => {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        setStep('number');
        setOtpCode(Array(OTP_LENGTH).fill(''));
        Animated.timing(stepFade, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }).start();
      });
    });
  }, [slideAnim, stepFade]);

  const handleSendOtp = async (data: MobileRegisterForm) => {
    try {
      const res = await registerWithMobile({
        mobile: data.mobile,
        mobileCountryCode: '+91',
        username: data.username,
        isAcceptPrivacy: data.isAcceptPrivacy,
      });
      if (res.success) {
        setMobile(data.mobile);
        goToOtp();
        startCountdown();

        toast.success(res.message ?? 'OTP sent to your mobile');
      }
    } catch (err: unknown) {
      const error = getApiError(err);

      if (!error) {
        toast.error(ERRORS.SOMETHING_WRONG.message);
        return;
      }

      toast.error(error.userMessage ?? ERRORS.REGISTER_FAILED.message);
    }
  };

  const handleVerifyOtp = async (code?: string) => {
    try {
      const otp = code ?? otpCode.join('');
      if (otp.length < OTP_LENGTH) {
        toast.warning('Please enter all 6 digits');
        return;
      }
      const r = await verifyMobileOtp({
        mobile: mobile,
        otp,
        mobileCountryCode: '+91',
      });
      if (r.success) {
        toast.success(r.message ?? 'Mobile number verify successfully.');
        setStatus('success');
      }
    } catch (err: unknown) {
      const error = getApiError(err);
      setStatus('error');
      if (!error) {
        toast.error(ERRORS.SOMETHING_WRONG.message);
        return;
      }
      if (error.code === ERRORS.OTP_EXPIRED.code) {
        setOtpCode(Array(OTP_LENGTH).fill(''));
      }
      toast.error(error.userMessage ?? ERRORS.VERIFY_FAILED.message);
      setTimeout(() => setStatus('idle'), 1500);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || isLoading) return;
    setOtpCode(Array(OTP_LENGTH).fill(''));
    setStatus('idle');
    try {
      const r = await resendMobileOtp({ mobile, mobileCountryCode: '+91' });
      if (r.success) {
        startCountdown();
        toast.success(r.message ?? 'OTP resent successfully.');
      }
    } catch (err: unknown) {
      const error = getApiError(err);

      if (!error) {
        toast.error(ERRORS.SOMETHING_WRONG.message);
        return;
      }

      toast.error(error.userMessage ?? ERRORS.RESEND_FAILED.message);
    }
  };

  const otpValue = useMemo(() => otpCode.join(''), [otpCode]);
  const isComplete = otpValue.length === OTP_LENGTH && !otpCode.includes('');

  return (
    <Animated.View style={[styles.container, { opacity: stepFade }]}>
      {step === 'number' ? (
        <View>
          <Controller
            control={mobileForm.control}
            name="username"
            render={({ field: { onChange, value } }) => (
              <AppInput
                label="Name"
                keyboardType="default"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                value={value}
                onChangeText={onChange}
                error={mobileForm.formState.errors.username?.message}
              />
            )}
          />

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

          <Controller
            control={mobileForm.control}
            name="isAcceptPrivacy"
            render={({ field: { onChange, value } }) => (
              <CheckBox
                value={value}
                onChange={onChange}
                error={mobileForm.formState.errors.isAcceptPrivacy?.message}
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
            onChangeStatus={(s: OTPStatus) => setStatus(s)}
            onSetDigits={o => setOtpCode(o)}
            digits={otpCode}
          />

          <View style={styles.btnCon}>
            <AppButton
              label="Verify & Sign In"
              onPress={() => handleVerifyOtp()}
              loading={isLoading}
              disabled={isLoading || !isComplete || status === 'success'}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.resendRow,
              (countdown > 0 || isLoading) && styles.opacity,
            ]}
            onPress={handleResend}
            disabled={countdown > 0 || isLoading}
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

export default RegisterMobileForm;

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
