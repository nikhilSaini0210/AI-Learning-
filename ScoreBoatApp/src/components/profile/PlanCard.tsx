import { Animated, StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { formatDate, navigate, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { AppButton, UsageBar } from '../ui';
import PlanBadge from '../ui/PlanBadge';
import { useAuth, useTheme } from '../../hooks';
import { routes } from '../../navigation';
import { StartFourPoints } from '../../assets/icons';

const PlanCard: FC<{ enterAnim: Animated.Value }> = ({ enterAnim }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { subscription } = useAuth();

  const isUpgradeble =
    subscription?.planType === 'TRY' || subscription?.planType === 'FREE';

  const onUpgradePlan = () => {
    navigate(routes.UpgradePlan);
  };

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: enterAnim,
          transform: [
            {
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(20), 0],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={Colors.gradientGoldHighlight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.hairline}
      />

      <View style={styles.headerRow}>
        <View>
          <Text style={styles.planLabel}>CURRENT PLAN</Text>
          <View style={styles.planCon}>
            <PlanBadge plan={subscription?.planType} size="lg" />
            {subscription?.planType === 'FREE' && (
              <Text style={styles.freeNote}>Upgrade for more</Text>
            )}
          </View>
        </View>
        <View style={styles.flexEnd}>
          <Text style={styles.price}>
            {subscription?.price === 0 ? 'Free' : `₹${subscription?.price}`}
          </Text>
          <Text style={styles.expiry}>
            {subscription?.expiryDate
              ? `Expires ${formatDate(subscription?.expiryDate)}`
              : 'No expiry'}
          </Text>
        </View>
      </View>

      <LinearGradient
        colors={Colors.gradientHeroLine}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.divider}
      />

      <View style={styles.barsWrap}>
        <UsageBar
          label="Exams"
          used={subscription?.examsUsed}
          total={subscription?.totalExams}
          delay={200}
          style={{ marginBottom: rs.verticalScale(12) }}
          color={Colors.exam}
        />
        <UsageBar
          label="Mock Tests"
          used={subscription?.mockTestsUsed}
          total={subscription?.totalMockTests}
          delay={350}
          style={{ marginBottom: rs.verticalScale(12) }}
          color={Colors.mock}
        />
        <UsageBar
          label="Flash Cards this week"
          used={subscription?.flashCardsUsedThisWeek}
          total={subscription?.flashCardsPerWeek}
          delay={500}
          color={Colors.flashCard}
        />
      </View>

      {isUpgradeble && (
        <View style={styles.upgradeBtn}>
          <AppButton
            label={
              subscription.planType === 'FREE'
                ? 'Upgrade to TRY or PRO'
                : 'Upgrade to PRO'
            }
            icon={<StartFourPoints c={Colors.bgDeep} s={rs.font(14)} />}
            onPress={onUpgradePlan}
          />
        </View>
      )}
    </Animated.View>
  );
};

export default PlanCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(20),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      marginBottom: rs.verticalScale(20),
      shadowColor: Colors.gold,
      shadowOpacity: 0.07,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(6) },
      elevation: 6,
    },
    hairline: { height: rs.verticalScale(1.5) },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: rs.scale(18),
      paddingTop: rs.verticalScale(16),
      paddingBottom: rs.verticalScale(14),
    },
    planCon: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
    },
    planLabel: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Medium,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(6),
      letterSpacing: rs.scale(0.8),
    },
    flexEnd: { alignItems: 'flex-end' },
    freeNote: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    price: {
      fontSize: rs.font(20),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
    },
    expiry: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(2),
    },
    divider: {
      height: rs.verticalScale(1),
      marginHorizontal: rs.scale(18),
      marginBottom: rs.verticalScale(16),
    },
    barsWrap: {
      paddingHorizontal: rs.scale(18),
      paddingBottom: rs.verticalScale(16),
    },
    upgradeBtn: {
      marginHorizontal: rs.scale(18),
      marginVertical: rs.verticalScale(16),
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.45,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 8,
    },
    upgradeBtnGrad: {
      flexDirection: 'row',
      justifyContent: 'center',
      paddingVertical: rs.verticalScale(14),
      alignItems: 'center',
      gap: rs.scale(3),
    },
    upgradeBtnText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
      letterSpacing: rs.scale(0.4),
    },
  });
