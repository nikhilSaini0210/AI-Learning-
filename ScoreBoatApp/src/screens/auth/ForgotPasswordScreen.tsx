import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useCallback, useMemo, useState } from 'react';
import { AuthLayout } from '../../components/layout';
import { AuthCard, AuthHeader } from '../../components/auth';
import { Controller, useForm } from 'react-hook-form';
import { AppButton, AppInput } from '../../components/ui';
import { ERRORS, getApiError, goBack, navigate, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useAuth, useTheme, useToast } from '../../hooks';
import { EmailForm, emailSchema } from './authSchema';
import { yupResolver } from '@hookform/resolvers/yup';
import { routes } from '../../navigation';

const ForgotPasswordScreen: FC = () => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const { forgotPasswordOtp, isLoading } = useAuth();
  const { toast } = useToast();
  const [sent, setSent] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EmailForm>({
    resolver: yupResolver(emailSchema),
    defaultValues: { email: '' },
    mode: 'all',
  });

  const onSubmit = useCallback(
    async (data: EmailForm) => {
      if (sent) return;
      try {
        const r = await forgotPasswordOtp({ email: data.email });
        if (r?.success) {
          setSent(true);
          toast.success(r.message ?? 'OTP sent to your email');
          navigate(routes.EmailOtpVerify, {
            email: data.email,
            flow: 'forgot_password',
          });
        }
      } catch (err: unknown) {
        const error = getApiError(err);
        toast.error(error?.userMessage ?? ERRORS.SEND_FAILED.message);
      }
    },
    [forgotPasswordOtp, toast, sent],
  );

  const handleBack = useCallback(() => goBack(), []);

  const handleSubmitEditing = useMemo(
    () => handleSubmit(onSubmit),
    [handleSubmit, onSubmit],
  );

  return (
    <AuthLayout>
      <AuthHeader
        flowLabel={'Forgot Password?'}
        iconName="key-outline"
        subtitle={
          "No worries — enter your registered email\nand we'll send you a reset code."
        }
      />
      <AuthCard>
        <Animated.View pointerEvents={sent ? 'none' : 'auto'}>
          <Text style={s.inputLabel}>Email address</Text>

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <AppInput
                label="Enter your email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                value={value}
                onChangeText={onChange}
                error={errors.email?.message}
                onSubmitEditing={handleSubmitEditing}
              />
            )}
          />

          <View style={s.btnWrap}>
            <AppButton
              label="Send Reset Code"
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              disabled={isLoading || sent}
            />
          </View>

          <View style={s.helperRow}>
            <Text style={s.helperText}>Remember your password?{'  '}</Text>
            <TouchableOpacity
              onPress={handleBack}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Sign in"
            >
              <Text style={s.helperLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </AuthCard>
    </AuthLayout>
  );
};

export default ForgotPasswordScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    inputLabel: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Medium,
      color: Colors.textSecondary,
      letterSpacing: rs.scale(0.4),
      textTransform: 'uppercase',
      marginBottom: rs.verticalScale(8),
    },
    btnWrap: {
      marginTop: rs.verticalScale(6),
      marginBottom: rs.verticalScale(20),
    },
    helperRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
    },
    helperText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    helperLink: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },
  });
