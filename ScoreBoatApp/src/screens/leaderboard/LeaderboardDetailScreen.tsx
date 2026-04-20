import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { SimpleLayout } from '../../components/layout';
import {
  EmptyState,
  EmptyView,
  InfoRow,
  Navbar,
  SectionHeader,
  StatCard,
} from '../../components/ui';
import { universalStyles } from '../../styles';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { useRoute } from '@react-navigation/native';
import { LeaderboardDetailsRoutePros } from '../../navigation';
import {
  getDefaultConfig,
  getRanksConfig,
  PerformanceBar,
  RankKey,
  scoreColor,
  ScoreRing,
} from '../../components/leaderboard';
import { formatDate, formatTime, rs } from '../../utils';
import { HeroCard } from '../../components/leaderboard';
import {
  BookIcon,
  BookOpenIcon,
  BookshelfIcon,
  CalendarIcon,
  ChartBarIcon,
  CheckBox,
  ClipBoardIcon,
  CloseIcon,
  HelpIcon,
  TimerIcon,
} from '../../assets/icons';
import { useTheme } from '../../hooks';

const LeaderboardDetailScreen: FC = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const routes = useRoute<LeaderboardDetailsRoutePros>();
  const { entry, isCurrentUser } = routes?.params;

  const ringAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const barAnim = useRef(new Animated.Value(0)).current;
  const infoAnim = useRef(new Animated.Value(0)).current;

  const RANK_CONFIG = useMemo(() => getRanksConfig(Colors), [Colors]);
  const DEFAULT_RANK_CFG = useMemo(() => getDefaultConfig(Colors), [Colors]);

  useEffect(() => {
    Animated.stagger(80, [
      Animated.spring(ringAnim, {
        toValue: 1,
        friction: 7,
        tension: 55,
        useNativeDriver: true,
      }),
      Animated.timing(statsAnim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(barAnim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(infoAnim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [barAnim, infoAnim, ringAnim, statsAnim]);

  if (!entry) {
    return (
      <SimpleLayout isScrollable={false}>
        <Navbar
          isBack={true}
          title={'Rank Detail'}
          style={universalStyles.navbar}
          textStyle={universalStyles.navBerText}
          children={<EmptyView />}
        />
        <EmptyState message="Details not found" />
      </SimpleLayout>
    );
  }

  const cfg = RANK_CONFIG[entry.rank as RankKey] ?? DEFAULT_RANK_CFG;
  const isTop3 = entry.rank <= 3;
  const ringColor = scoreColor(entry.scorePercentage, Colors);

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isBack={true}
        style={universalStyles.navbar}
        title={'Rank Detail'}
        textStyle={universalStyles.navBerText}
        children={
          <LinearGradient
            colors={isTop3 ? cfg.gradient : Colors.gradientRank0}
            style={styles.navRankBadge}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text
              style={[
                styles.navRankText,
                { color: isTop3 ? Colors.bgDeep : Colors.textSecondary },
              ]}
            >
              #{entry.rank}
            </Text>
          </LinearGradient>
        }
      />
      <ScrollView
        style={universalStyles.flex}
        contentContainerStyle={universalStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces
      >
        <HeroCard entry={entry} isCurrentUser={isCurrentUser} />

        <Animated.View
          style={[
            styles.ringSection,
            {
              opacity: ringAnim,
              transform: [
                {
                  scale: ringAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.92, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={Colors.gradientHero}
            style={styles.ringSectionCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <LinearGradient
              colors={['transparent', ringColor + '55', 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ringSectionHairline}
            />

            <View style={styles.ringRow}>
              <ScoreRing
                percentage={entry.scorePercentage}
                color={ringColor}
                enterAnim={ringAnim}
              />
              <View style={styles.ringRight}>
                <View style={styles.quickStat}>
                  <CheckBox s={rs.font(20)} />
                  <View>
                    <Text style={[styles.quickVal, { color: Colors.success }]}>
                      {entry.correct}
                    </Text>
                    <Text style={styles.quickLabel}>Correct</Text>
                  </View>
                </View>
                <View style={styles.quickDivider} />
                <View style={styles.quickStat}>
                  <CloseIcon s={rs.font(20)} c={Colors.error} />
                  <View>
                    <Text style={[styles.quickVal, { color: Colors.error }]}>
                      {entry.incorrect}
                    </Text>
                    <Text style={styles.quickLabel}>Incorrect</Text>
                  </View>
                </View>
                <View style={styles.quickDivider} />
                <View style={styles.quickStat}>
                  <TimerIcon s={rs.font(20)} c={Colors.gold} />
                  <View>
                    <Text style={[styles.quickVal, { color: Colors.gold }]}>
                      {formatTime(entry.timeTaken)}
                    </Text>
                    <Text style={styles.quickLabel}>Time</Text>
                  </View>
                </View>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        <SectionHeader
          title="Stats"
          dot
          style={{ marginBottom: rs.verticalScale(12) }}
        />
        <View style={styles.statCards}>
          <StatCard
            icon={<ChartBarIcon s={rs.font(18)} c={ringColor} />}
            value={`${entry.scorePercentage}%`}
            label="Score"
            accent={ringColor}
            delay={0}
            style={universalStyles.flex}
          />
          <StatCard
            icon={<ClipBoardIcon s={rs.font(18)} c={Colors.textMuted} />}
            value={entry.totalQuestions}
            label="Total Qs"
            accent={Colors.textMuted}
            delay={60}
            style={universalStyles.flex}
          />
        </View>
        <View
          style={[styles.statCards, { marginBottom: rs.verticalScale(20) }]}
        >
          <StatCard
            icon={<CheckBox />}
            value={entry.correct}
            label="Correct"
            accent={Colors.success}
            delay={120}
            style={universalStyles.flex}
          />
          <StatCard
            icon={<CloseIcon s={rs.font(18)} c={Colors.error} />}
            value={entry.incorrect}
            label="Incorrect"
            accent={Colors.error}
            delay={180}
            style={universalStyles.flex}
          />
        </View>

        <SectionHeader
          title="Performance Breakdown"
          dot
          style={{ marginBottom: rs.verticalScale(12) }}
        />
        <View style={styles.sectionCard}>
          <PerformanceBar
            total={entry.totalQuestions}
            correct={entry.correct}
            incorrect={entry.incorrect}
            attempted={entry.attemptedQuestions}
            enterAnim={barAnim}
          />
        </View>

        <SectionHeader
          title="Exam Info"
          dot
          style={{
            marginBottom: rs.verticalScale(12),
            marginTop: rs.verticalScale(4),
          }}
        />
        <Animated.View
          style={[
            styles.sectionCard,
            {
              opacity: infoAnim,
              transform: [
                {
                  translateY: infoAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [rs.verticalScale(12), 0],
                  }),
                },
              ],
            },
          ]}
        >
          <InfoRow
            icon={<BookshelfIcon s={rs.font(17)} />}
            label="Exam"
            value={entry.exam}
          />
          <InfoRow
            icon={<BookIcon s={rs.font(17)} />}
            label="Subject"
            value={entry.subject}
          />
          <InfoRow
            icon={<BookOpenIcon s={rs.font(17)} />}
            label="Topic"
            value={entry.topic}
          />
          <InfoRow
            icon={<CalendarIcon s={rs.font(17)} />}
            label="Date"
            value={formatDate(entry.examDate)}
          />
          <InfoRow
            icon={<HelpIcon s={rs.font(17)} />}
            label="Attempted"
            value={`${entry.attemptedQuestions} / ${entry.totalQuestions}`}
          />
          <InfoRow
            icon={<TimerIcon c={Colors.gold} s={rs.font(17)} />}
            label="Time Taken"
            value={formatTime(entry.timeTaken)}
          />
        </Animated.View>
      </ScrollView>
    </SimpleLayout>
  );
};

export default LeaderboardDetailScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    navRankBadge: {
      paddingHorizontal: rs.scale(12),
      paddingVertical: rs.verticalScale(5),
      borderRadius: rs.scale(20),
      minWidth: rs.scale(44),
      alignItems: 'center',
    },
    navRankText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
    },
    ringSection: { marginBottom: rs.verticalScale(24) },
    ringSectionCard: {
      borderRadius: rs.moderateScale(22),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
    },
    ringSectionHairline: { height: rs.verticalScale(1.5) },
    ringRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(20),
      padding: rs.scale(20),
    },
    ringRight: {
      flex: 1,
      gap: rs.verticalScale(8),
    },
    quickStat: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(10),
    },

    quickVal: {
      fontSize: rs.font(16),
      fontFamily: Fonts.Bold,
      lineHeight: rs.font(20),
    },
    quickLabel: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    quickDivider: { height: 1, backgroundColor: Colors.tabBorder },
    statCards: {
      flexDirection: 'row',
      gap: rs.scale(10),
      marginBottom: rs.verticalScale(10),
    },

    sectionCard: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(18),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      padding: rs.scale(16),
      marginBottom: rs.verticalScale(20),
    },
  });
