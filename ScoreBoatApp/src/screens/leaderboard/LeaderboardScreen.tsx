import {
  Animated,
  Easing,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { FC, useCallback, useMemo, useRef, useState } from 'react';
import { SimpleLayout } from '../../components/layout';
import {
  ErrorState,
  Navbar,
  ScoreBoatLoader,
  SectionHeader,
} from '../../components/ui';
import { universalStyles } from '../../styles';
import { useApi, useAuth, useTheme } from '../../hooks';
import { examApi, LeaderboardData, LeaderboardEntry } from '../../api';
import { navigate, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { Stats, StatsStrip } from '../../components/bookmarks';
import {
  CurrentUserFooter,
  PodiumCard,
  RankRow,
} from '../../components/leaderboard';
import { routes } from '../../navigation';
import { TabScreenProps } from '../../context';
import { LightBoltIcon, TargetIcon, TrophyIcon } from '../../assets/icons';

const LeaderboardScreen: FC<TabScreenProps> = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const podiumAnim = useRef(new Animated.Value(0)).current;
  const secAnim = useRef(new Animated.Value(0)).current;
  const footerSlide = useRef(new Animated.Value(0)).current;

  const playEntrance = useCallback(() => {
    Animated.stagger(70, [
      Animated.timing(podiumAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(secAnim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [podiumAnim, secAnim]);

  const {
    data: leaderboard,
    loading,
    error,
    execute: fetchLeaderboard,
  } = useApi<LeaderboardData>(
    useCallback(
      () => examApi.getLeaderboard({ exam: user?.exam.title }),
      [user?.exam.title],
    ),
    {
      immediate: true,
      errorToast: true,
      onSuccess: d => {
        playEntrance();

        if (d?.currentUser) {
          Animated.spring(footerSlide, {
            toValue: 1,
            friction: 8,
            tension: 60,
            delay: 600,
            useNativeDriver: true,
          }).start();
        }
        setRefreshing(false);
      },
    },
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    podiumAnim.setValue(0);
    footerSlide.setValue(0);
    fetchLeaderboard();
  }, [podiumAnim, footerSlide, fetchLeaderboard]);

  const onLeaderboardDetails = useCallback(
    (entry?: LeaderboardEntry | null) => {
      if (!entry) return;
      navigate(routes.LeaderboardDetail, {
        entry: entry,
        isCurrentUser: leaderboard?.currentUser?.user._id === entry.user._id,
      });
    },
    [leaderboard?.currentUser?.user._id],
  );

  const podiumEntries = useMemo(() => {
    if (!leaderboard) return [];
    const top3 = leaderboard.topTen.slice(0, 3);
    if (top3.length < 2) return top3;
    const order = [
      top3.find(e => e.rank === 2),
      top3.find(e => e.rank === 1),
      top3.find(e => e.rank === 3),
    ].filter(Boolean) as LeaderboardEntry[];
    return order;
  }, [leaderboard]);

  const listEntries = useMemo(() => {
    if (!leaderboard) return [];
    return leaderboard.topTen.slice(3);
  }, [leaderboard]);

  const currentUserInList = useMemo(() => {
    if (!leaderboard?.currentUser) return false;
    return leaderboard.topTen.some(
      e => e.user._id === leaderboard.currentUser?.user._id,
    );
  }, [leaderboard]);

  const showCurrentUserFooter = Boolean(
    leaderboard?.currentUser && !currentUserInList,
  );

  const stats: Stats[] = useMemo(() => {
    if (!leaderboard) return [];
    return [
      {
        label: 'Participants',
        value: leaderboard?.totalParticipants,
        icon: (
          <TrophyIcon
            c={Colors.gold}
            s={rs.font(16)}
            styles={styles.statIcon}
          />
        ),
        color: Colors.gold,
      },
      {
        label: 'Top 10',
        value: 'Shown',
        icon: (
          <TargetIcon
            c={Colors.error}
            s={rs.font(16)}
            styles={styles.statIcon}
          />
        ),
        color: Colors.error,
      },
      {
        label: 'Live',
        value: 'Rankings',
        icon: (
          <LightBoltIcon
            c={Colors.gold}
            s={rs.font(16)}
            styles={styles.statIcon}
          />
        ),
        color: Colors.gold,
      },
    ];
  }, [leaderboard, styles, Colors]);

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isBack={false}
        style={universalStyles.navbar}
        title={'Leaderboard'}
        children={
          leaderboard && (
            <View style={styles.participantsBadge}>
              <Text style={styles.participantsText}>
                {leaderboard.totalParticipants}
              </Text>
            </View>
          )
        }
      />

      {loading ? (
        <View style={universalStyles.loaderContainer}>
          <ScoreBoatLoader size={140} />
        </View>
      ) : error ? (
        <View style={universalStyles.paddingHorizontal}>
          <ErrorState
            message={error?.userMessage ?? 'Failed to load leaderboard'}
            onPress={fetchLeaderboard}
          />
        </View>
      ) : (
        <ScrollView
          style={universalStyles.flex}
          contentContainerStyle={[
            universalStyles.scrollContent,
            showCurrentUserFooter && { paddingBottom: rs.verticalScale(110) },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.gold}
              colors={[Colors.gold]}
            />
          }
        >
          {leaderboard && <StatsStrip stats={stats} />}
          {podiumEntries.length > 0 && (
            <Animated.View
              style={[
                styles.podiumWrap,
                {
                  opacity: podiumAnim,
                  transform: [
                    {
                      scale: podiumAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.94, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.podiumGlow} />
              <View style={styles.podiumRow}>
                {podiumEntries.map((entry, i) => (
                  <PodiumCard
                    key={entry._id}
                    entry={entry}
                    animDelay={i * 120}
                    onPress={() => onLeaderboardDetails(entry)}
                  />
                ))}
              </View>
            </Animated.View>
          )}
          {listEntries.length > 0 && (
            <SectionHeader
              title="Rankings"
              style={{ opacity: secAnim } as any}
            />
          )}
          {listEntries.map((entry, i) => (
            <RankRow
              key={entry._id}
              entry={entry}
              index={i}
              isCurrentUser={
                leaderboard?.currentUser?.user._id === entry.user._id
              }
              onPress={() => onLeaderboardDetails(entry)}
            />
          ))}
        </ScrollView>
      )}

      {showCurrentUserFooter && leaderboard?.currentUser && (
        <CurrentUserFooter
          entry={leaderboard?.currentUser}
          slideAnim={footerSlide}
          onPress={() => onLeaderboardDetails(leaderboard?.currentUser)}
        />
      )}
    </SimpleLayout>
  );
};

export default LeaderboardScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    participantsBadge: {
      backgroundColor: Colors.bgGold,
      borderRadius: rs.scale(12),
      borderWidth: 1,
      borderColor: Colors.goldShadowLight,
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(3),
    },
    participantsText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
    podiumWrap: {
      marginBottom: rs.verticalScale(28),
      borderRadius: rs.moderateScale(24),
      overflow: 'hidden',
      backgroundColor: Colors.bgDarkBlue,
      borderWidth: 1,
      borderColor: Colors.tabBorder,
    },
    podiumGlow: {
      position: 'absolute',
      bottom: 0,
      left: '20%',
      right: '20%',
      height: rs.verticalScale(60),
      backgroundColor: Colors.bgGold,
      borderRadius: rs.scale(40),
    },
    podiumRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      paddingTop: rs.verticalScale(16),
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
      marginBottom: rs.verticalScale(12),
    },
    sectionDot: {
      width: rs.scale(6),
      height: rs.scale(6),
      borderRadius: rs.scale(3),
      backgroundColor: Colors.gold,
      shadowColor: Colors.gold,
      shadowOpacity: 0.8,
      shadowRadius: rs.scale(4),
      shadowOffset: { width: 0, height: 0 },
    },
    sectionTitle: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
    },
    statIcon: { marginBottom: rs.verticalScale(2) },
  });
