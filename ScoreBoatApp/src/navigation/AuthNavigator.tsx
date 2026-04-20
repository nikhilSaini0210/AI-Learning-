import React, { FC } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList, routes } from './Routes';
import {
  EmailOtpVerifyScreen,
  ForgotPasswordScreen,
  LoginScreen,
  RegisterScreen,
  ResetPasswordScreen,
} from '../screens/auth';
import { SCREEN_OPTIONS } from './constants';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator: FC = () => {
  return (
    <Stack.Navigator
      screenOptions={SCREEN_OPTIONS}
      initialRouteName={routes.Login}
    >
      <Stack.Screen name={routes.Login} component={LoginScreen} />
      <Stack.Screen name={routes.Register} component={RegisterScreen} />
      <Stack.Screen
        name={routes.ForgotPassword}
        component={ForgotPasswordScreen}
      />
      <Stack.Screen
        name={routes.ResetPassword}
        component={ResetPasswordScreen}
      />
      <Stack.Screen
        name={routes.EmailOtpVerify}
        component={EmailOtpVerifyScreen}
      />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
