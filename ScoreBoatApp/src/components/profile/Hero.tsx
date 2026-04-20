import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { formatDate, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import ProfileAvatar from './ProfileAvatar';
import { useAuth, useTheme } from '../../hooks';
import {
  BookshelfIcon,
  CheckIcon,
  EmailIcon,
  GradCap,
  PhoneIcon,
  WaringIcon,
} from '../../assets/icons';

const Hero: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { user } = useAuth();
  const heroAnim = useRef(new Animated.Value(0)).current;
  const heroSlide = useRef(new Animated.Value(-rs.verticalScale(20))).current;

  useEffect(() => {
    Animated.stagger(70, [
      Animated.parallel([
        Animated.timing(heroAnim, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(heroSlide, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [heroAnim, heroSlide]);

  const isEmail = !!user?.email;
  const isVerified = isEmail ? user?.isVerified : user?.isMobileVerified;

  return (
    <Animated.View
      style={[
        styles.heroWrap,
        { opacity: heroAnim, transform: [{ translateY: heroSlide }] },
      ]}
    >
      <View style={styles.heroCard}>
        <LinearGradient
          colors={Colors.gradientGoldHighlight}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.heroHairline}
        />

        <ProfileAvatar
          name={user?.username}
          enterAnim={heroAnim}
          isVerified={user?.isVerified || user?.isMobileVerified}
        />

        <View style={styles.nameRow}>
          <Text style={styles.name}>{user?.username}</Text>
        </View>

        <View style={styles.emailRow}>
          {isEmail ? (
            <EmailIcon c={Colors.textMuted} s={rs.font(13)} />
          ) : (
            <PhoneIcon c={Colors.textMuted} s={rs.font(13)} />
          )}
          <Text style={styles.emailText}>
            {isEmail
              ? user?.email
              : `${user?.mobileCountryCode} ${user?.mobile}`}
          </Text>
          {isVerified ? (
            <View style={styles.verifiedPill}>
              <CheckIcon c={Colors.success} s={rs.font(10)} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          ) : (
            <View style={styles.unverifiedPill}>
              <WaringIcon c={Colors.goldLight} s={rs.font(10)} />
              <Text style={styles.unverifiedText}>Unverified</Text>
            </View>
          )}
        </View>

        <View style={styles.pillRow}>
          <View style={styles.coursePill}>
            <GradCap c={Colors.gold} s={rs.font(12)} />
            <Text style={styles.pillText}>{user?.course.title}</Text>
          </View>
          <View style={styles.examPill}>
            <BookshelfIcon c={Colors.iconExamPill} s={rs.font(12)} />
            <Text style={styles.pillText}>{user?.exam.title}</Text>
          </View>
        </View>

        <Text style={styles.memberSince}>
          Member since {formatDate(user?.createdAt ?? new Date().toISOString())}
        </Text>
      </View>
    </Animated.View>
  );
};

export default Hero;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    heroWrap: {
      marginBottom: rs.verticalScale(20),
    },
    heroCard: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(22),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
      alignItems: 'center',
      paddingTop: rs.verticalScale(24),
      paddingBottom: rs.verticalScale(20),
      paddingHorizontal: rs.scale(20),
      shadowColor: Colors.gold,
      shadowOpacity: 0.08,
      shadowRadius: rs.scale(20),
      shadowOffset: { width: 0, height: rs.verticalScale(6) },
      elevation: 8,
    },
    heroHairline: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: rs.verticalScale(1.5),
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
      marginBottom: rs.verticalScale(8),
    },
    name: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
    },

    emailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      marginBottom: rs.verticalScale(14),
    },
    emailText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    verifiedPill: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: rs.scale(2),
      backgroundColor: Colors.verPillBg,
      borderWidth: 1,
      borderColor: Colors.verPillBorder,
      borderRadius: rs.scale(20),
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(2),
    },
    verifiedText: {
      fontSize: rs.font(10),
      fontFamily: Fonts.SemiBold,
      color: Colors.success,
    },
    unverifiedPill: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: rs.scale(2),
      backgroundColor: Colors.goldBg,
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      borderRadius: rs.scale(20),
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(2),
    },

    unverifiedText: {
      fontSize: rs.font(10),
      fontFamily: Fonts.SemiBold,
      color: Colors.goldLight,
    },

    pillRow: {
      flexDirection: 'row',
      gap: rs.scale(8),
      marginBottom: rs.verticalScale(12),
    },
    coursePill: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: Colors.goldBg,
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      borderRadius: rs.scale(20),
      paddingHorizontal: rs.scale(12),
      paddingVertical: rs.verticalScale(5),
      gap: rs.scale(4),
    },
    examPill: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: Colors.examPillBg,
      borderWidth: 1,
      borderColor: Colors.examPillBorder,
      borderRadius: rs.scale(20),
      paddingHorizontal: rs.scale(12),
      paddingVertical: rs.verticalScale(5),
      gap: rs.scale(4),
    },
    pillText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
    },
    memberSince: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
  });
