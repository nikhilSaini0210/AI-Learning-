import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { LeaderboardEntry } from '../../api';
import { formatTime, getInitials, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { universalStyles } from '../../styles';
import { scoreColor } from './contsants';
import { ChevronRight, TimerIcon } from '../../assets/icons';
import { usePressScale, useTheme } from '../../hooks';

interface Props {
  entry: LeaderboardEntry;
  index: number;
  isCurrentUser: boolean;
  onPress: () => void;
}

const RankRow: FC<Props> = ({ entry, index, isCurrentUser, onPress }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const enterAnim = useRef(new Animated.Value(0)).current;
  const { onIn, onOut, pressScale } = usePressScale();

  useEffect(() => {
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 380,
      delay: Math.min(index * 60, 500),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enterAnim, index]);

  const pct = entry.scorePercentage;

  return (
    <TouchableWithoutFeedback
      onPress={onPress}
      onPressIn={onIn}
      onPressOut={onOut}
    >
      <Animated.View
        style={[
          styles.wrap,
          isCurrentUser && styles.wrapCurrent,
          {
            opacity: enterAnim,

            transform: [
              {
                translateX: enterAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [rs.scale(-24), 0],
                }),
              },
              { scale: pressScale },
            ],
          },
        ]}
      >
        {isCurrentUser && (
          <LinearGradient
            colors={[Colors.gold, Colors.goldDim]}
            style={styles.currentAccent}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          />
        )}

        <View
          style={[styles.rankBadge, isCurrentUser && styles.rankBadgeCurrent]}
        >
          <Text
            style={[styles.rankNum, isCurrentUser && { color: Colors.gold }]}
          >
            {entry.rank}
          </Text>
        </View>

        <View style={[styles.avatar, isCurrentUser && styles.avatarCurrent]}>
          <Text style={styles.avatarText}>
            {getInitials(entry.user.username)}
          </Text>
        </View>

        <View style={styles.info}>
          <Text
            style={[styles.name, isCurrentUser && { color: Colors.gold }]}
            numberOfLines={1}
          >
            {entry.user.username}
            {isCurrentUser && <Text style={styles.youTag}> (You)</Text>}
          </Text>
          <Text style={styles.subject} numberOfLines={1}>
            {entry.subject}
          </Text>
        </View>

        <View style={styles.right}>
          <Text style={[styles.pct, { color: scoreColor(pct, Colors) }]}>
            {pct}%
          </Text>
          <View style={universalStyles.iconTextCon}>
            <TimerIcon s={rs.font(10.5)} c={Colors.textMuted} />
            <Text style={styles.time}>{formatTime(entry.timeTaken)}</Text>
          </View>
        </View>

        <ChevronRight
          s={rs.font(15)}
          c={isCurrentUser ? Colors.gold : Colors.textMuted}
          styles={styles.chevron}
        />
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

export default RankRow;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(16),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(11),
      marginBottom: rs.verticalScale(8),
      gap: rs.scale(10),
      overflow: 'hidden',
    },
    wrapCurrent: {
      borderColor: Colors.softGoldBorder,
      backgroundColor: Colors.goldBgDark,
      shadowColor: Colors.gold,
      shadowOpacity: 0.15,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
    },
    currentAccent: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: rs.scale(3.5),
    },
    rankBadge: {
      width: rs.scale(32),
      height: rs.scale(32),
      borderRadius: rs.scale(16),
      backgroundColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    rankBadgeCurrent: { backgroundColor: Colors.bgGold },
    rankNum: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      color: Colors.textSecondary,
    },
    avatar: {
      width: rs.scale(38),
      height: rs.scale(38),
      borderRadius: rs.scale(19),
      backgroundColor: Colors.bgAvatar,
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    avatarCurrent: {
      backgroundColor: Colors.bgGold,
      borderColor: Colors.softGoldBorder,
    },
    avatarText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      color: Colors.textSecondary,
    },
    info: { flex: 1, minWidth: 0 },
    name: {
      fontSize: rs.font(13.5),
      fontFamily: Fonts.SemiBold,
      color: Colors.textPrimary,
    },
    youTag: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Medium,
      color: Colors.gold,
    },
    subject: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(2),
    },
    right: { alignItems: 'flex-end', flexShrink: 0 },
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
