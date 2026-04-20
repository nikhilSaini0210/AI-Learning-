import { Animated, Easing, StyleSheet } from 'react-native';
import React, { FC, ReactNode, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';
import { BORDER_RADIUS } from './constants';

interface Props {
  children: ReactNode;
}

const AuthCard: FC<Props> = ({ children }) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const cardAnim = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(rs.verticalScale(40))).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(cardSlide, {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cardTransform = useMemo(() => [{ translateY: cardSlide }], []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View
      style={[s.card, { opacity: cardAnim, transform: cardTransform }]}
    >
      <LinearGradient
        colors={Colors.whiteGradientSoft}
        style={[StyleSheet.absoluteFill, { borderRadius: BORDER_RADIUS }]}
      />
      <LinearGradient
        colors={Colors.gradientGoldHighlight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={s.cardTopAccent}
      />
      {children}
    </Animated.View>
  );
};

export default AuthCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: BORDER_RADIUS,
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      paddingHorizontal: rs.scale(20),
      paddingBottom: rs.verticalScale(28),
      shadowColor: Colors.shadowGold,
      shadowOpacity: 0.08,
      shadowRadius: rs.scale(24),
      shadowOffset: { width: 0, height: rs.verticalScale(8) },
      elevation: 10,
    },
    cardTopAccent: {
      height: rs.verticalScale(1.5),
      marginBottom: rs.verticalScale(24),
      marginHorizontal: -rs.scale(20),
    },
  });
