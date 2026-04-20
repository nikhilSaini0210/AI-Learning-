import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { getInitialName, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { LeaderboardEntry } from '../../api';
import LinearGradient from 'react-native-linear-gradient';
import Avatar from './Avatar';
import { ArrowRightThin, Bronze, Crown, Silver } from '../../assets/icons';
import { usePressScale, useTheme } from '../../hooks';
import { getRanksConfig, RankKey } from './contsants';

interface Props {
  entry: LeaderboardEntry;
  animDelay: number;
  onPress: () => void;
}

const PodiumCard: FC<Props> = ({ entry, animDelay, onPress }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const rank = entry.rank as RankKey;
  const RANK_CONFIG = useMemo(() => getRanksConfig(Colors), [Colors]);
  const cfg = RANK_CONFIG[rank];

  const riseAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const crownAnim = useRef(new Animated.Value(0)).current;
  const { onIn, onOut, pressScale } = usePressScale();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: animDelay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(riseAnim, {
        toValue: 1,
        friction: 7,
        tension: 55,
        delay: animDelay,
        useNativeDriver: true,
      }),
    ]).start();
    if (rank === 1) {
      Animated.spring(crownAnim, {
        toValue: 1,
        friction: 4,
        tension: 80,
        delay: animDelay + 300,
        useNativeDriver: true,
      }).start();
    }
  }, [animDelay, crownAnim, fadeAnim, rank, riseAnim]);

  return (
    <TouchableWithoutFeedback
      onPress={onPress}
      onPressIn={onIn}
      onPressOut={onOut}
    >
      <Animated.View
        style={[
          styles.wrap,
          rank === 1 && styles.wrapFirst,
          {
            opacity: fadeAnim,
            transform: [
              {
                translateY: riseAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [rs.verticalScale(40), 0],
                }),
              },
              { scale: pressScale },
            ],
          },
        ]}
      >
        <Animated.View
          style={[
            styles.crown,
            rank === 1 && {
              transform: [
                {
                  scale: crownAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                  }),
                },
              ],
            },
          ]}
        >
          {cfg.crown === 'crown' ? (
            <Crown s={rs.font(30)} />
          ) : cfg.crown === 'silver' ? (
            <Silver />
          ) : (
            <Bronze />
          )}
        </Animated.View>

        <View
          style={[
            styles.avatarWrap,
            { borderColor: cfg.border, shadowColor: cfg.shadow },
          ]}
        >
          <Avatar
            name={entry.user.username}
            rank={rank}
            size={rank === 1 ? rs.scale(64) : rs.scale(52)}
          />
        </View>

        <Text
          style={[styles.name, { color: cfg.labelColor }]}
          numberOfLines={1}
        >
          {getInitialName(entry.user.username)}
        </Text>

        <Text style={[styles.score, { color: cfg.labelColor }]}>
          {entry.scorePercentage}%
        </Text>

        <LinearGradient
          colors={cfg.gradient}
          style={[styles.podium, { height: cfg.podiumH }]}
        >
          <Text style={styles.rankLabel}>{cfg.label}</Text>
        </LinearGradient>

        <View style={styles.tapHint}>
          <Text style={styles.tapHintText}>View</Text>
          <ArrowRightThin s={rs.font(10)} c={Colors.hintText} />
        </View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

export default PodiumCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      alignItems: 'center',
      flex: 1,
      paddingTop: rs.verticalScale(8),
    },
    wrapFirst: { paddingTop: 0 },
    crown: {
      marginBottom: rs.verticalScale(4),
    },
    avatarWrap: {
      borderRadius: rs.scale(40),
      borderWidth: 2.5,
      shadowOpacity: 0.35,
      shadowRadius: rs.scale(10),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
      elevation: 8,
      marginBottom: rs.verticalScale(6),
    },
    name: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      marginBottom: rs.verticalScale(2),
      maxWidth: rs.scale(80),
      textAlign: 'center',
    },
    score: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      marginBottom: rs.verticalScale(6),
    },
    podium: {
      width: '100%',
      borderTopLeftRadius: rs.moderateScale(10),
      borderTopRightRadius: rs.moderateScale(10),
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingTop: rs.verticalScale(6),
    },
    rankLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
    },
    tapHint: {
      position: 'absolute',
      bottom: rs.verticalScale(4),
      right: rs.scale(6),
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: rs.scale(3),
    },
    tapHintText: {
      fontSize: rs.font(9),
      fontFamily: Fonts.SemiBold,
      color: Colors.hintText,
    },
  });
