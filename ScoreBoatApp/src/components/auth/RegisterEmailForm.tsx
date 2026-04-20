import { StyleSheet, View } from 'react-native';
import React, { FC, useCallback, useMemo } from 'react';
import { AppButton, AppInput, CheckBox } from '../ui';
import { useAuth, useToast } from '../../hooks';
import { Controller, useForm } from 'react-hook-form';
import { ERRORS, getApiError, rs } from '../../utils';
import { yupResolver } from '@hookform/resolvers/yup';
import { emailRegisterSchema, EnailRegisterForm } from '../../screens/auth';

const RegisterEmailForm: FC = () => {
  const styles = useMemo(() => getStyles(), []);
  const { register, isLoading } = useAuth();
  const { toast } = useToast();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EnailRegisterForm>({
    resolver: yupResolver(emailRegisterSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      isAcceptPrivacy: true,
    },
    mode: 'all',
  });

  const onSubmit = useCallback(
    async (data: EnailRegisterForm) => {
      try {
        const r = await register({
          username: data.username,
          email: data.email,
          password: data.password,
          isAcceptPrivacy: data.isAcceptPrivacy,
        });
        if (r?.success) {
          toast.success(
            r.message ??
              'User registered successfully. Please verify your email.',
          );
        }
      } catch (err: unknown) {
        const error = getApiError(err);
        toast.error(error?.userMessage ?? ERRORS.REGISTER_FAILED.message);
      }
    },
    [register, toast],
  );

  return (
    <View style={styles.wrap}>
      <Controller
        control={control}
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
            error={errors.username?.message}
          />
        )}
      />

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

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Confirm Password"
            isPassword
            returnKeyType="done"
            value={value}
            onChangeText={onChange}
            error={errors.confirmPassword?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="isAcceptPrivacy"
        render={({ field: { onChange, value } }) => (
          <CheckBox
            value={value}
            onChange={onChange}
            error={errors.isAcceptPrivacy?.message}
          />
        )}
      />

      <AppButton
        label="Create Account"
        onPress={handleSubmit(onSubmit)}
        loading={isLoading}
        disabled={isLoading}
      />
    </View>
  );
};

export default RegisterEmailForm;

const getStyles = () =>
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
    privacyWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: rs.verticalScale(14),
    },
  });
