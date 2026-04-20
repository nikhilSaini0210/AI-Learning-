import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { Crown } from '../../assets/icons';
import { useTheme } from '../../hooks';
import { getPlanMeta } from './helper';

const AlreadyPro: FC<{ enterAnim: Animated.Value }> = ({ enterAnim }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const ringAnim = useRef(new Animated.Value(0)).current;

  const PLAN_META = getPlanMeta(Colors);

  useEffect(() => {
    const animated = Animated.loop(
      Animated.sequence([
        Animated.timing(ringAnim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(ringAnim, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    animated.start();
    return () => animated.stop();
  }, [ringAnim]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [
            {
              scale: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.88, 1],
              }),
            },
          ],
        },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ringOuter,
          {
            opacity: ringAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.1, 0.35],
            }),
          },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ringInner,
            {
              transform: [
                {
                  scale: ringAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.12],
                  }),
                },
              ],
            },
          ]}
        />
      </Animated.View>

      <LinearGradient colors={Colors.proGradient} style={styles.crownWrap}>
        <Crown s={rs.font(44)} />
      </LinearGradient>

      <Text style={styles.title}>You're on Pro!</Text>
      <Text style={styles.subtitle}>
        You already have the best plan.{'\n'}Enjoy unlimited AI-powered exam
        prep.
      </Text>

      <View style={styles.grid}>
        {PLAN_META.PRO.features.map((f, i) => (
          <View key={i} style={styles.gridItem}>
            {f.icon}
            <Text style={styles.gridText}>{f.text}</Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );
};

export default AlreadyPro;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flex: 1,
      alignItems: 'center',
      paddingTop: rs.verticalScale(40),
    },
    ringOuter: {
      position: 'absolute',
      top: rs.verticalScale(20),
      width: rs.scale(180),
      height: rs.scale(180),
      borderRadius: rs.scale(90),
      backgroundColor: Colors.gold,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    ringInner: {
      width: rs.scale(180),
      height: rs.scale(180),
      borderRadius: rs.scale(90),
      backgroundColor: Colors.gold,
    },
    crownWrap: {
      width: rs.scale(90),
      height: rs.scale(90),
      borderRadius: rs.scale(28),
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: rs.verticalScale(20),
      shadowColor: Colors.gold,
      shadowOpacity: 0.5,
      shadowRadius: rs.scale(18),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 12,
    },
    title: {
      fontSize: rs.font(26),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
      marginBottom: rs.verticalScale(10),
    },
    subtitle: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      textAlign: 'center',
      lineHeight: rs.font(22),
    },
    grid: {
      width: '100%',
      marginTop: rs.verticalScale(28),
      gap: rs.verticalScale(10),
    },
    gridItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(12),
      backgroundColor: Colors.courseBgR,
      borderRadius: rs.moderateScale(12),
      borderWidth: 1,
      borderColor: Colors.courseBorderR,
      padding: rs.scale(14),
    },
    gridText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Medium,
      color: Colors.textSecondary,
      flex: 1,
    },
  });
