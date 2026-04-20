import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useMemo } from 'react';
import { RecentExam } from '../../api';
import { scoreColor } from '../leaderboard';
import { formatDate, formatTime, rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import { Fonts } from '../../constants';
import {
  CheckIcon,
  CircleIcon,
  RefreshIcon,
  TimerIcon,
} from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  exam: RecentExam;
  onRetake: (exam: RecentExam) => void;
  enterAnim: Animated.Value;
}

const RecentExamRow: FC<Props> = ({ exam, onRetake, enterAnim }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const pct = exam.scorePercentage;
  const color = scoreColor(pct, Colors);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [
            {
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(16), 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.card}>
        <View
          style={[
            styles.scorePill,
            { backgroundColor: color + '18', borderColor: color + '44' },
          ]}
        >
          <Text style={[styles.scorePct, { color }]}>{pct}%</Text>
          <Text style={styles.scoreLabel}>Score</Text>
        </View>

        <View style={styles.info}>
          <View style={styles.topRow}>
            <Text style={styles.examName} numberOfLines={1}>
              {exam.exam}
            </Text>
            <CircleIcon s={rs.font(7)} c={color} />
          </View>
          <Text style={styles.subject} numberOfLines={1}>
            {exam.subject}
          </Text>
          <View style={styles.metaRow}>
            <CheckIcon />
            <Text style={styles.meta}>
              {exam.correct}/{exam.totalQuestions}
            </Text>
            <CircleIcon />
            <TimerIcon />
            <Text style={styles.meta}>{formatTime(exam.timeTaken)}</Text>
            <CircleIcon />
            <Text style={styles.meta}>{formatDate(exam.examDate)}</Text>
          </View>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                { width: `${pct}%` as any, backgroundColor: color },
              ]}
            />
          </View>
        </View>

        <TouchableOpacity
          onPress={() => onRetake(exam)}
          style={styles.retakeBtn}
          activeOpacity={0.75}
        >
          <LinearGradient
            colors={Colors.goldGradientFade}
            style={styles.retakeGrad}
          >
            <RefreshIcon />
            <Text style={styles.retakeText}>Retake</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default RecentExamRow;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    wrap: { marginBottom: rs.verticalScale(10) },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(12),
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(16),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      padding: rs.scale(12),
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.1,
      shadowRadius: rs.scale(8),
      shadowOffset: { width: 0, height: rs.verticalScale(2) },
      elevation: 3,
    },
    scorePill: {
      width: rs.scale(56),
      alignItems: 'center',
      paddingVertical: rs.verticalScale(8),
      borderRadius: rs.moderateScale(12),
      borderWidth: 1,
      flexShrink: 0,
    },
    scorePct: { fontSize: rs.font(16), fontFamily: Fonts.Bold },
    scoreLabel: {
      fontSize: rs.font(9),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(1),
    },
    info: { flex: 1 },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      marginBottom: rs.verticalScale(2),
    },
    examName: {
      fontSize: rs.font(13.5),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      flex: 1,
    },
    subject: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(5),
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: rs.scale(4),
      marginBottom: rs.verticalScale(6),
    },
    meta: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    barTrack: {
      height: rs.verticalScale(3),
      backgroundColor: Colors.tabBorder,
      borderRadius: rs.scale(2),
      overflow: 'hidden',
    },
    barFill: { height: '100%', borderRadius: rs.scale(2) },
    retakeBtn: {
      borderRadius: rs.scale(10),
      overflow: 'hidden',
      flexShrink: 0,
    },
    retakeGrad: {
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(10),
      alignItems: 'center',
      gap: rs.verticalScale(2),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      borderRadius: rs.scale(10),
    },
    retakeText: {
      fontSize: rs.font(9.5),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },
  });
