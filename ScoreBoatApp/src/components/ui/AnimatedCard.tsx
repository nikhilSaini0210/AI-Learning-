import { Animated, Easing, StyleSheet } from 'react-native';
import React, { FC, ReactNode, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

interface Props {
  children: ReactNode;
}

const AnimatedCard: FC<Props> = ({ children }) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const cardAnim = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(rs.verticalScale(32))).current;

  useEffect(() => {
    Animated.stagger(60, [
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
      ]),
    ]).start();
  }, [cardAnim, cardSlide]);

  return (
    <Animated.View
      style={[
        s.card,
        { opacity: cardAnim, transform: [{ translateY: cardSlide }] },
      ]}
    >
      <LinearGradient
        colors={Colors.gradientGoldHighlight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={s.cardAccent}
      />
      {children}
    </Animated.View>
  );
};

export default AnimatedCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(20),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      paddingHorizontal: rs.scale(16),
      paddingBottom: rs.verticalScale(8),
      shadowColor: Colors.gold,
      shadowOpacity: 0.06,
      shadowRadius: rs.scale(20),
      shadowOffset: { width: 0, height: rs.verticalScale(6) },
      elevation: 8,
    },
    cardAccent: {
      height: rs.verticalScale(1.5),
      marginBottom: rs.verticalScale(20),
      marginHorizontal: -rs.scale(16),
    },
  });
