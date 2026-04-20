import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useEffect, useRef } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { ACCENT } from '../../screens/start-test-flow/constants';
import { rs } from '../../utils';
import { Colors, Fonts } from '../../constants';

interface Props {
  score: number;
  total: number;
  onRetry: () => void;
  onDone: () => void;
}

const QuestionDone: FC<Props> = ({ score, total, onDone, onRetry }) => {
  const pct = Math.round((score / total) * 100);
  const emoji = pct >= 70 ? '🎉' : pct >= 40 ? '📈' : '💪';
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.spring(anim, {
      toValue: 1,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    });
    animated.start();

    return () => animated.stop();
  }, [anim]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: anim,
          transform: [
            {
              scale: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.88, 1],
              }),
            },
          ],
        },
      ]}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>Mock Test Complete!</Text>
      <View style={styles.scoreCard}>
        <LinearGradient
          colors={['rgba(139,92,246,0.15)', 'rgba(139,92,246,0.04)']}
          style={styles.scoreGrad}
        >
          <Text style={styles.scorePct}>{pct}%</Text>
          <Text style={styles.scoreSub}>
            {score} correct out of {total}
          </Text>
        </LinearGradient>
      </View>
      <View style={styles.btnRow}>
        <TouchableOpacity
          onPress={onRetry}
          style={[styles.btn, styles.retryBtn]}
          activeOpacity={0.85}
        >
          <Text style={styles.retryText}>↺ Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onDone} activeOpacity={0.85}>
          <LinearGradient
            colors={[ACCENT, ACCENT + 'CC']}
            style={styles.btn}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.doneText}>View Summary →</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default QuestionDone;

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: rs.wp(8),
  },
  emoji: { fontSize: rs.font(56), marginBottom: rs.verticalScale(10) },
  title: {
    fontSize: rs.font(22),
    fontFamily: Fonts.Bold,
    color: Colors.textPrimary,
    marginBottom: rs.verticalScale(20),
  },
  scoreCard: {
    width: '100%',
    borderRadius: rs.moderateScale(18),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.3)',
    marginBottom: rs.verticalScale(24),
  },
  scoreGrad: { alignItems: 'center', paddingVertical: rs.verticalScale(22) },
  scorePct: { fontSize: rs.font(44), fontFamily: Fonts.Bold, color: ACCENT },
  scoreSub: {
    fontSize: rs.font(13),
    fontFamily: Fonts.Regular,
    color: Colors.textMuted,
    marginTop: rs.verticalScale(4),
  },
  btnRow: { flexDirection: 'row', gap: rs.scale(12), width: '100%' },
  btn: {
    flex: 1,
    height: rs.verticalScale(52),
    borderRadius: rs.moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtn: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.tabBorder,
  },
  retryText: {
    fontSize: rs.font(14),
    fontFamily: Fonts.Bold,
    color: Colors.textSecondary,
  },
  doneText: {
    fontSize: rs.font(14),
    fontFamily: Fonts.Bold,
    color: Colors.white,
  },
});
