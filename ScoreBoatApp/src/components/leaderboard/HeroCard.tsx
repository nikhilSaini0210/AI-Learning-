import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { LeaderboardEntry } from '../../api';
import {
  getDefaultConfig,
  getRanksConfig,
  RankKey,
  rankSuffix,
} from './contsants';
import { AppColors, Fonts } from '../../constants';
import { getInitials, rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import { Bronze, Crown, Silver } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  entry: LeaderboardEntry;
  isCurrentUser: boolean | undefined;
}

const HeroCard: FC<Props> = ({ entry, isCurrentUser = false }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const heroAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const RANK_CONFIG = useMemo(() => getRanksConfig(Colors), [Colors]);
  const DEFAULT_RANK_CFG = useMemo(() => getDefaultConfig(Colors), [Colors]);
  const cfg = RANK_CONFIG[entry.rank as RankKey] ?? DEFAULT_RANK_CFG;
  const isTop3 = entry.rank <= 3;

  useEffect(() => {
    Animated.spring(heroAnim, {
      toValue: 1,
      friction: 8,
      tension: 65,
      useNativeDriver: true,
    }).start();
  }, [heroAnim]);

  useEffect(() => {
    if (entry.rank !== 1) return;
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1.0,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [entry.rank, pulseAnim]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: heroAnim,
          transform: [
            {
              translateY: heroAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-rs.verticalScale(20), 0],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={
          isTop3
            ? [cfg.bg, Colors.heroBg]
            : isCurrentUser
            ? Colors.gradientCurrentUser
            : Colors.gradientHero
        }
        style={styles.card}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <LinearGradient
          colors={
            isTop3
              ? ['transparent', cfg.labelColor, 'transparent']
              : isCurrentUser
              ? Colors.gradientGoldHighlight
              : Colors.gradientHeroLine
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.hairline}
        />

        <View style={styles.body}>
          <View style={styles.avatarSection}>
            {entry.rank === 1 && (
              <Animated.View
                style={[
                  styles.pulseRing,
                  {
                    borderColor: cfg.labelColor + '44',
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              />
            )}
            <View
              style={[
                styles.avatarOuter,
                { borderColor: cfg.border, shadowColor: cfg.shadow },
              ]}
            >
              <LinearGradient
                colors={isTop3 ? cfg.gradient : Colors.gradientRank0}
                style={styles.avatarGrad}
              >
                <Text
                  style={[styles.avatarInitials, { fontSize: rs.font(30) }]}
                >
                  {getInitials(entry.user.username)}
                </Text>
              </LinearGradient>
            </View>
            {isTop3 && (
              <View style={styles.crown}>
                {cfg.crown === 'crown' ? (
                  <Crown s={rs.font(22)} />
                ) : cfg.crown === 'silver' ? (
                  <Silver s={rs.font(22)} />
                ) : (
                  <Bronze s={rs.font(22)} />
                )}
              </View>
            )}
          </View>

          <View style={styles.info}>
            <Text style={[styles.name, isTop3 && { color: cfg.labelColor }]}>
              {entry.user.username}
              {isCurrentUser && <Text style={styles.youTag}> · You</Text>}
            </Text>

            <Text style={styles.email} numberOfLines={1}>
              {entry.user.email}
            </Text>

            <View style={styles.pillRow}>
              <LinearGradient
                colors={
                  isTop3 ? cfg.gradient : [Colors.tabBorder, Colors.bgInput]
                }
                style={styles.rankPill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text
                  style={[
                    styles.rankPillText,
                    { color: isTop3 ? Colors.bgDeep : Colors.textSecondary },
                  ]}
                >
                  {rankSuffix(entry.rank)} Place
                </Text>
              </LinearGradient>

              <View style={styles.examPill}>
                <Text style={styles.examPillText}>{entry.exam}</Text>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

export default HeroCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: { marginBottom: rs.verticalScale(20) },
    card: {
      borderRadius: rs.moderateScale(22),
      borderWidth: 1.5,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
    },
    hairline: { height: rs.verticalScale(2) },
    body: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(16),
      padding: rs.scale(18),
    },
    avatarSection: { alignItems: 'center', position: 'relative' },
    pulseRing: {
      position: 'absolute',
      width: rs.scale(90),
      height: rs.scale(90),
      borderRadius: rs.scale(45),
      borderWidth: 2,
      top: -rs.scale(7),
      left: -rs.scale(7),
    },
    avatarOuter: {
      width: rs.scale(76),
      height: rs.scale(76),
      borderRadius: rs.scale(38),
      borderWidth: 3,
      overflow: 'hidden',
      shadowOpacity: 0.35,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 8,
    },
    avatarGrad: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarInitials: {
      fontFamily: Fonts.Bold,
      color: Colors.heroText,
    },
    crown: {
      position: 'absolute',
      top: -rs.verticalScale(14),
      // fontSize: rs.font(22),
      // textAlign: 'center',
    },
    info: { flex: 1, minWidth: 0 },
    name: {
      fontSize: rs.font(17),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(3),
    },
    youTag: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Medium,
      color: Colors.gold,
    },
    email: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(10),
    },
    pillRow: { flexDirection: 'row', gap: rs.scale(6), flexWrap: 'wrap' },
    rankPill: {
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(4),
      borderRadius: rs.scale(20),
    },
    rankPillText: { fontSize: rs.font(11), fontFamily: Fonts.Bold },
    examPill: {
      backgroundColor: 'rgba(138,155,181,0.1)',
      borderRadius: rs.scale(20),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(4),
    },
    examPillText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Medium,
      color: Colors.textSecondary,
    },
  });
