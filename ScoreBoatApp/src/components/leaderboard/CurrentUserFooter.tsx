import {
  Animated,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useMemo } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { formatTime, getInitials, rs } from '../../utils';
import { LeaderboardEntry } from '../../api';
import { scoreColor } from './contsants';
import { universalStyles } from '../../styles';
import { usePressScale, useTheme } from '../../hooks';
import { ChevronRight, TimerIcon } from '../../assets/icons';

interface Props {
  entry: LeaderboardEntry;
  slideAnim: Animated.Value;
  onPress: () => void;
}

const CurrentUserFooter: FC<Props> = ({ entry, slideAnim, onPress }) => {
  const { onIn, onOut, pressScale } = usePressScale();
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          transform: [
            {
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(80), 0],
              }),
            },
          ],
          opacity: slideAnim,
        },
      ]}
    >
      <LinearGradient
        colors={Colors.gradientSurfaceFade}
        style={styles.fadeTop}
        pointerEvents="none"
      />

      <LinearGradient
        colors={Colors.goldGradientFade}
        style={styles.card}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <LinearGradient
          colors={Colors.gradientGoldHighlight}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.hairline}
        />
        <TouchableWithoutFeedback
          onPress={onPress}
          onPressIn={onIn}
          onPressOut={onOut}
        >
          <Animated.View
            style={[styles.inner, { transform: [{ scale: pressScale }] }]}
          >
            <View style={styles.rankBadge}>
              <Text style={styles.rankNum}>#{entry.rank}</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(entry.user.username)}
              </Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={1}>
                {entry.user.username}
              </Text>
              <Text style={styles.sub}>Your ranking · {entry.subject}</Text>
            </View>
            <View style={styles.right}>
              <Text
                style={[
                  styles.pct,
                  { color: scoreColor(entry.scorePercentage, Colors) },
                ]}
              >
                {entry.scorePercentage}%
              </Text>
              <View style={universalStyles.iconTextCon}>
                <TimerIcon s={rs.font(10.5)} c={Colors.textMuted} />
                <Text style={styles.time}>{formatTime(entry.timeTaken)}</Text>
              </View>
            </View>

            <ChevronRight
              s={rs.font(15)}
              c={Colors.gold}
              styles={styles.chevron}
            />
          </Animated.View>
        </TouchableWithoutFeedback>
      </LinearGradient>
    </Animated.View>
  );
};

export default CurrentUserFooter;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 10,
    },
    fadeTop: {
      height: rs.verticalScale(24),
    },
    card: {
      marginHorizontal: rs.wp(2),
      borderRadius: rs.moderateScale(18),
      borderWidth: 1.5,
      borderColor: Colors.softGoldBorder,
      overflow: 'hidden',
      marginTop: rs.verticalScale(10),
      marginBottom: rs.verticalScale(30),
      shadowColor: Colors.gold,
      shadowOpacity: 0.2,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: -rs.verticalScale(4) },
    },
    hairline: { height: rs.verticalScale(1.5) },
    inner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(10),
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(12),
    },
    rankBadge: {
      width: rs.scale(38),
      height: rs.scale(38),
      borderRadius: rs.scale(19),
      backgroundColor: Colors.bgGold,
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rankNum: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
    avatar: {
      width: rs.scale(38),
      height: rs.scale(38),
      borderRadius: rs.scale(19),
      backgroundColor: Colors.bgGold,
      borderWidth: 1.5,
      borderColor: Colors.gold,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
    info: { flex: 1, minWidth: 0 },
    name: {
      fontSize: rs.font(13.5),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
    sub: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(2),
    },
    right: { alignItems: 'flex-end' },
    pct: { fontSize: rs.font(14), fontFamily: Fonts.Bold },
    time: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(2),
    },
    chevron: {
      fontFamily: Fonts.Thin,
      flexShrink: 0,
    },
  });
