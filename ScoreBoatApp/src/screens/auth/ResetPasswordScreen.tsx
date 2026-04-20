import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useCallback, useMemo } from 'react';
import { AuthLayout } from '../../components/layout';
import { AuthCard, AuthHeader } from '../../components/auth';
import { ResetPasswordRouteProp, routes } from '../../navigation';
import { useRoute } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';
import { AppButton, AppInput, Icon } from '../../components/ui';
import { ResetPasswordForm, resetPasswordSchema } from './authSchema';
import { yupResolver } from '@hookform/resolvers/yup';
import { ERRORS, getApiError, resetAndNavigate, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useAuth, useTheme, useToast } from '../../hooks';

const ResetPasswordScreen: FC = () => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const route = useRoute<ResetPasswordRouteProp>();
  const { email } = route.params ?? {};

  const { resetPassword, isLoading } = useAuth();
  const { toast } = useToast();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordForm>({
    resolver: yupResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
    mode: 'all',
  });

  const onSubmit = useCallback(
    async (data: ResetPasswordForm) => {
      if (!email) {
        toast.error('Session expired. Please start the reset process again.');
        resetAndNavigate(routes.ForgotPassword);
        return;
      }

      try {
        const r = await resetPassword({ email, newPassword: data.newPassword });
        if (r?.success) {
          toast.success(r.message ?? 'Password reset successfully.');
          resetAndNavigate(routes.Login);
        }
      } catch (err: unknown) {
        const error = getApiError(err);
        toast.error(error?.userMessage ?? ERRORS.RESET_FAILED.message);
      }
    },
    [email, resetPassword, toast],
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

  return (
    <AuthLayout>
      <AuthHeader
        flowLabel={'Set New Password'}
        iconName="key-outline"
        subtitle={'Create a strong password for\n'}
        maskedEmail={maskedEmail}
      />
      <AuthCard>
        <Controller
          control={control}
          name="newPassword"
          render={({ field: { onChange, value } }) => (
            <AppInput
              label="New password"
              isPassword
              returnKeyType="next"
              value={value}
              onChangeText={onChange}
              error={errors.newPassword?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, value } }) => (
            <AppInput
              label="Confirm new password"
              isPassword
              returnKeyType="done"
              value={value}
              onChangeText={onChange}
              error={errors.confirmPassword?.message}
            />
          )}
        />

        <View style={s.btnWrap}>
          <AppButton
            label="Reset Password"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            disabled={isLoading}
          />
        </View>

        <View style={s.securityNote}>
          <Icon
            iconFamily="Ionicons"
            name="shield-checkmark-outline"
            size={rs.font(16)}
            color={Colors.success}
          />
          <Text style={s.securityText}>
            Your password is encrypted and never stored in plain text.
          </Text>
        </View>
      </AuthCard>
    </AuthLayout>
  );
};

export default ResetPasswordScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    btnWrap: {
      marginBottom: rs.verticalScale(20),
    },
    securityNote: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
      backgroundColor: Colors.barBg,
      borderRadius: rs.moderateScale(10),
      borderWidth: 1,
      borderColor: Colors.borderIdle,
      padding: rs.scale(12),
    },
    securityText: {
      flex: 1,
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      lineHeight: rs.font(16),
    },
  });
