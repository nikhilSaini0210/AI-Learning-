import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useMemo } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import { useAuth, useTheme } from '../../hooks';
import { PlanBadge, UsageBar } from '../ui';
import { StartFourPoints } from '../../assets/icons';

interface Props {
  enterAnim: Animated.Value;
  onUpgrade: () => void;
}

const PlanCard: FC<Props> = ({ enterAnim, onUpgrade }) => {
  const { subscription: SUB } = useAuth();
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
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(16), 0],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient colors={Colors.gradientHero} style={styles.card}>
        <LinearGradient
          colors={Colors.gradientGoldHighlight}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.hairline}
        />
        <View style={styles.header}>
          <View>
            <Text style={styles.label}>CURRENT PLAN</Text>
            <View style={styles.planRow}>
              <PlanBadge plan={SUB?.planType} size="md" />
              <Text style={styles.planName}>
                {SUB?.planType === 'FREE'
                  ? 'Free'
                  : SUB?.planType === 'TRY'
                  ? 'Try Plan'
                  : 'Pro Plan'}
              </Text>
            </View>
          </View>
          {SUB?.planType !== 'PRO' && (
            <TouchableOpacity
              onPress={onUpgrade}
              style={styles.upgradeBtn}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={Colors.gradientMainInactive}
                style={styles.upgradeGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <StartFourPoints />
                <Text style={styles.upgradeText}>Upgrade</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.bars}>
          <UsageBar
            label="Exams"
            used={SUB?.examsUsed}
            total={SUB?.totalExams}
            delay={0}
            color={Colors.exam}
          />
          <UsageBar
            label="Mock Tests"
            used={SUB?.mockTestsUsed}
            total={SUB?.totalMockTests}
            delay={120}
            color={Colors.mock}
          />
          <UsageBar
            label="Flash Cards this week"
            used={SUB?.flashCardsUsedThisWeek}
            total={SUB?.flashCardsPerWeek}
            delay={240}
            color={Colors.flashCard}
          />
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

export default PlanCard;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    wrap: { marginBottom: rs.verticalScale(24) },
    card: {
      borderRadius: rs.moderateScale(22),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.06,
      shadowRadius: rs.scale(14),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 5,
    },
    hairline: { height: rs.verticalScale(1.5) },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: rs.scale(16),
      paddingBottom: rs.verticalScale(4),
    },
    label: {
      fontSize: rs.font(9.5),
      fontFamily: Fonts.SemiBold,
      color: Colors.textMuted,
      letterSpacing: rs.scale(0.8),
      marginBottom: rs.verticalScale(6),
    },
    planRow: { flexDirection: 'row', alignItems: 'center', gap: rs.scale(8) },
    planName: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
    },
    upgradeBtn: { borderRadius: rs.scale(12), overflow: 'hidden' },
    upgradeGrad: {
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(8),
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(3),
    },
    upgradeText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
    },
    bars: {
      paddingHorizontal: rs.scale(16),
      paddingBottom: rs.verticalScale(16),
      gap: rs.verticalScale(4),
    },
  });
