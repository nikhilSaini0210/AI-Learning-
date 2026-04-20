import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { getInitials, rs } from '../../utils';
import { AVATAR_SIZE } from './constants';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { AlertIcon, CheckIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  name: string | undefined;
  isVerified: boolean | undefined;
  enterAnim: Animated.Value;
}

const ProfileAvatar: FC<Props> = ({
  name = 'U',
  enterAnim,
  isVerified = false,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const ringAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(ringAnim, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(ringAnim, {
          toValue: 0,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();
    Animated.timing(glowAnim, {
      toValue: 1,
      duration: 600,
      delay: 400,
      useNativeDriver: true,
    }).start();
  }, [ringAnim, glowAnim]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: enterAnim,
          transform: [
            {
              scale: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.7, 1],
              }),
            },
          ],
        },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.outerGlow,
          {
            opacity: ringAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.15, 0.5],
            }),
          },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.outerGlowInner,
            {
              transform: [
                {
                  scale: ringAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.08],
                  }),
                },
              ],
            },
          ]}
        />
      </Animated.View>

      <View style={styles.ring}>
        <LinearGradient colors={Colors.gradientHero} style={styles.circle}>
          <Text style={styles.initials}>{getInitials(name)}</Text>
        </LinearGradient>
      </View>

      {isVerified ? (
        <Animated.View style={[styles.badge, { opacity: glowAnim }]}>
          <LinearGradient
            colors={Colors.greenGradient}
            style={styles.badgeGrad}
          >
            <CheckIcon c={Colors.white} s={rs.font(11)} />
          </LinearGradient>
        </Animated.View>
      ) : (
        <Animated.View style={[styles.badge, { opacity: glowAnim }]}>
          <LinearGradient
            colors={Colors.errorGradient}
            style={styles.badgeGrad}
          >
            <AlertIcon c={Colors.white} s={rs.font(11)} />
          </LinearGradient>
        </Animated.View>
      )}
    </Animated.View>
  );
};

export default ProfileAvatar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    container: {
      width: AVATAR_SIZE + rs.scale(20),
      height: AVATAR_SIZE + rs.scale(20),
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: rs.verticalScale(14),
    },
    outerGlow: {
      position: 'absolute',
      width: AVATAR_SIZE + rs.scale(28),
      height: AVATAR_SIZE + rs.scale(28),
      borderRadius: (AVATAR_SIZE + rs.scale(28)) / 2,
      backgroundColor: Colors.gold,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    outerGlowInner: {
      width: AVATAR_SIZE + rs.scale(28),
      height: AVATAR_SIZE + rs.scale(28),
      borderRadius: (AVATAR_SIZE + rs.scale(28)) / 2,
      backgroundColor: Colors.gold,
    },
    ring: {
      width: AVATAR_SIZE + rs.scale(6),
      height: AVATAR_SIZE + rs.scale(6),
      borderRadius: (AVATAR_SIZE + rs.scale(6)) / 2,
      borderWidth: 2,
      borderColor: Colors.gold,
      padding: rs.scale(2),
      shadowColor: Colors.gold,
      shadowOpacity: 0.4,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: 0 },
      elevation: 8,
    },
    circle: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    initials: {
      fontSize: rs.font(28),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
      letterSpacing: rs.scale(1),
    },
    badge: {
      position: 'absolute',
      bottom: rs.scale(4),
      right: rs.scale(4),
      borderRadius: rs.scale(12),
      borderWidth: 2,
      borderColor: Colors.bgDeep,
    },
    badgeGrad: {
      width: rs.scale(22),
      height: rs.scale(22),
      borderRadius: rs.scale(11),
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
