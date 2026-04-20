import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { FC, useCallback, useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuth, useTheme, useToast } from '../../hooks';
import { EmailLoginForm, emailLoginSchema } from '../../screens/auth';
import { Controller, useForm } from 'react-hook-form';
import { AppButton, AppInput } from '../ui';
import { ERRORS, getApiError, navigate, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { routes } from '../../navigation';
import { authApi } from '../../api';
import GoogleSignInButton from './GoogleSignInButton';

const EmailForm: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { login, isLoading } = useAuth();
  const { toast } = useToast();
  const [isEmailOtpLogin, setIsEmailOtpLoading] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    setError,
    formState: { errors },
  } = useForm<EmailLoginForm>({
    resolver: yupResolver(emailLoginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'all',
  });

  const isAnyLoading = isLoading || isEmailOtpLogin;

  const handleApiError = useCallback(
    (err: unknown, fallbackMessage: string) => {
      const error = getApiError(err);
      toast.error(error?.userMessage ?? fallbackMessage);
    },
    [toast],
  );

  const onSubmit = useCallback(
    async (data: EmailLoginForm) => {
      try {
        const res = await login(data);
        if (res?.success) {
          toast.success(res.message ?? 'User logged in successfully.');
        }
      } catch (err: unknown) {
        handleApiError(err, ERRORS.LOGIN_FAILED.message);
      }
    },
    [login, toast, handleApiError]
  );

  const onEmailOtpLogin = useCallback(async () => {
    const email = getValues('email')?.trim();

    if (!email) {
      setError('email', { message: 'Email address is required' });
      return;
    }

    setIsEmailOtpLoading(true);
    try {
      const res = await authApi.loginWithOtp({ email });

      if (res?.data?.success) {
        toast.success(res.data.message ?? 'OTP sent to your email');
        navigate(routes.EmailOtpVerify, { email, flow: 'login' });
      }
    } catch (err: unknown) {
      handleApiError(err, ERRORS.SEND_FAILED.message);
    } finally {
      setIsEmailOtpLoading(false);
    }
  }, [getValues, setError, toast, handleApiError]);

  const onForgot = useCallback(() => {
    navigate(routes.ForgotPassword);
  }, []);

  return (
    <View style={styles.wrap}>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Email address"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            value={value}
            onChangeText={onChange}
            error={errors.email?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Password"
            isPassword
            returnKeyType="done"
            value={value}
            onChangeText={onChange}
            error={errors.password?.message}
          />
        )}
      />

      <TouchableOpacity
        style={styles.forgot}
        onPress={onForgot}
        activeOpacity={0.75}
      >
        <Text style={styles.forgotText}>Forgot password?</Text>
      </TouchableOpacity>

      <View style={styles.button}>
        <AppButton
          label="Sign In"
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
          disabled={isAnyLoading}
        />
      </View>

      <View style={styles.button}>
        <GoogleSignInButton
          disabled={isAnyLoading}
          onSuccess={() => toast.success('Signed in with Google!')}
          onError={msg => toast.error(msg)}
        />
      </View>

      <AppButton
        label="Sign In with Email OTP"
        onPress={onEmailOtpLogin}
        loading={isEmailOtpLogin}
        disabled={isAnyLoading}
      />
    </View>
  );
};

export default EmailForm;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      paddingTop: rs.verticalScale(2),
    },
    forgot: {
      alignSelf: 'flex-end',
      marginTop: rs.verticalScale(-4),
      marginBottom: rs.verticalScale(20),
      padding: rs.scale(4),
    },
    forgotText: {
      fontSize: rs.font(12.5),
      fontFamily: Fonts.Medium,
      color: Colors.textGold,
    },
    button: {
      marginBottom: rs.verticalScale(20),
    },
  });
