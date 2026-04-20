import { Animated, StyleSheet, View } from 'react-native';
import React, { FC, useCallback, useMemo, useRef, useState } from 'react';
import { navigate, rs } from '../../utils';
import {
  AuthCard,
  AuthLink,
  AuthOr,
  AuthTabBar,
  AuthWelcome,
  EmailForm,
  LogoSlide,
  MobileOtpForm,
} from '../../components/auth';
import { TabKey } from './contsants';
import { AuthLayout } from '../../components/layout';
import { routes } from '../../navigation';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

const LoginScreen: FC = () => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const [activeTab, setActiveTab] = useState<TabKey>('email');

  const emailOpacity = useRef(new Animated.Value(1)).current;
  const mobileOpacity = useRef(new Animated.Value(0)).current;

  const isEmail = activeTab === 'email';
  const isMobile = activeTab === 'mobile';

  const onPressRegister = useCallback(() => {
    navigate(routes.Register);
  }, []);

  return (
    <AuthLayout>
      <LogoSlide />

      <AuthCard>
        <AuthWelcome
          title="Welcome back"
          subtitle="Sign in to continue your journey"
        />

        <AuthTabBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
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
            <EmailForm />
          </Animated.View>

          <Animated.View
            style={[
              s.formLayer,
              isMobile && s.formLayerActive,
              { opacity: mobileOpacity },
            ]}
            pointerEvents={isMobile ? 'auto' : 'none'}
          >
            <MobileOtpForm />
          </Animated.View>
        </View>

        <AuthOr />

        <AuthLink
          title="New to ScoreBoat? "
          btnTitle="Create account"
          onPress={onPressRegister}
        />
      </AuthCard>
    </AuthLayout>
  );
};

export default LoginScreen;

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
