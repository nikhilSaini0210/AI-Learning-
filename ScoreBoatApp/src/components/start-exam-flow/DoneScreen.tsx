import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';
import { PartyIcon, RefreshIcon, RobotIcon } from '../../assets/icons';
import { universalStyles } from '../../styles';

interface Props {
  gotIt: number;
  total: number;
  onRestart: () => void;
  onRegen: () => void;
  enterAnim: Animated.Value;
}

const DoneScreen: FC<Props> = ({
  gotIt,
  total,
  onRestart,
  onRegen,
  enterAnim,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [
            {
              scale: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.88, 1],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.emoji}>
        <PartyIcon s={rs.font(56)} />
      </View>
      <Text style={styles.title}>Session Complete!</Text>
      <Text style={styles.sub}>You reviewed all {total} flash cards</Text>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={[styles.statVal, { color: Colors.success }]}>
            {gotIt}
          </Text>
          <Text style={styles.statLabel}>Got it</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statVal, { color: Colors.gold }]}>
            {total - gotIt}
          </Text>
          <Text style={styles.statLabel}>To review</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statVal, { color: Colors.textPrimary }]}>
            {Math.round((gotIt / total) * 100)}%
          </Text>
          <Text style={styles.statLabel}>Score</Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={onRestart}
        style={styles.primaryBtn}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={Colors.buttonGradient}
          style={styles.primaryGrad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={universalStyles.iconTextCon}>
            <RefreshIcon s={rs.font(15)} c={Colors.bgDeep} />
            <Text style={styles.primaryText}>Restart Session</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onRegen}
        style={styles.secondaryBtn}
        activeOpacity={0.7}
      >
        <View style={universalStyles.iconTextCon}>
          <RobotIcon s={rs.font(14)} c={Colors.success} />
          <Text style={styles.secondaryText}>Generate New Cards</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default DoneScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: rs.wp(8),
    },
    emoji: {
      marginBottom: rs.verticalScale(12),
    },
    title: {
      fontSize: rs.font(24),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(6),
    },
    sub: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(28),
    },
    stats: {
      flexDirection: 'row',
      backgroundColor: Colors.bgCard,
      borderRadius: rs.moderateScale(16),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
      marginBottom: rs.verticalScale(28),
      width: '100%',
    },
    stat: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: rs.verticalScale(14),
    },
    statDivider: { width: 1, backgroundColor: Colors.tabBorder },
    statVal: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      marginBottom: rs.verticalScale(2),
    },
    statLabel: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    primaryBtn: {
      width: '100%',
      borderRadius: rs.moderateScale(16),
      overflow: 'hidden',
      marginBottom: rs.verticalScale(12),
      shadowColor: Colors.gold,
      shadowOpacity: 0.35,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
      elevation: 6,
    },
    primaryGrad: {
      height: rs.verticalScale(54),
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
    },
    secondaryBtn: { paddingVertical: rs.verticalScale(14) },
    secondaryText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
    },
  });
