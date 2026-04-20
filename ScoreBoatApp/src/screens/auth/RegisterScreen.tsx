import { Animated, StyleSheet, View } from 'react-native';
import React, { FC, useCallback, useMemo, useRef, useState } from 'react';
import { AuthLayout } from '../../components/layout';
import {
  AuthCard,
  AuthLink,
  AuthOr,
  AuthTabBar,
  AuthWelcome,
  LogoSlide,
  RegisterEmailForm,
  RegisterMobileForm,
} from '../../components/auth';
import { TabKey } from './contsants';
import { navigate, rs } from '../../utils';
import { routes } from '../../navigation';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

const RegisterScreen: FC = () => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const [activeTab, setActiveTab] = useState<TabKey>('email');

  const emailOpacity = useRef(new Animated.Value(1)).current;
  const mobileOpacity = useRef(new Animated.Value(0)).current;

  const onPressSignIn = useCallback(() => {
    navigate(routes.Login);
  }, []);

  const onTabChange = useCallback((key: TabKey) => {
    setActiveTab(key);
  }, []);

  const isEmail = activeTab === 'email';

  return (
    <AuthLayout>
      <LogoSlide />
      <AuthCard>
        <AuthWelcome
          title="Create your account"
          subtitle="Start your learning journey with ScoreBoat"
        />

        <AuthTabBar
          activeTab={activeTab}
          onTabChange={onTabChange}
          mobileOpacity={mobileOpacity}
          emailOpacity={emailOpacity}
        />

        <View style={s.tabDivider} />

        <View style={s.formsWrap}>
          <Animated.View
            style={[
              s.formLayer,
              isEmail && s.formLayerActive,
              { opacity: emailOpacity },
            ]}
            pointerEvents={isEmail ? 'auto' : 'none'}
          >
            <RegisterEmailForm />
          </Animated.View>

          <Animated.View
            style={[
              s.formLayer,
              !isEmail && s.formLayerActive,
              { opacity: mobileOpacity },
            ]}
            pointerEvents={isEmail ? 'none' : 'auto'}
          >
            <RegisterMobileForm />
          </Animated.View>
        </View>

        <AuthOr />

        <AuthLink
          title="Already have an account? "
          btnTitle="Sign in"
          onPress={onPressSignIn}
        />
      </AuthCard>
    </AuthLayout>
  );
};

export default RegisterScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    tabDivider: {
      height: rs.verticalScale(1),
      backgroundColor: Colors.bgMutedBlueDark,
      marginBottom: rs.verticalScale(22),
      marginTop: rs.verticalScale(2),
    },
    formsWrap: {
      minHeight: rs.verticalScale(230),
      position: 'relative',
    },
    formLayer: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
    },
    formLayerActive: {
      position: 'relative',
    },
  });
