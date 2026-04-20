import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { formatPrice, rs } from '../../utils';
import PlanBadge from '../ui/PlanBadge';
import { AppColors, Fonts } from '../../constants';
import { usePressScale, useTheme } from '../../hooks';
import { getPlanMeta } from './helper';
import { Plans } from '../../api';

interface Props {
  plan: Plans;
  isSelected: boolean;
  isCurrent: boolean;
  isUpgradable: boolean;
  onPress: () => void;
  enterAnim: Animated.Value;
}

const UpgradePlanCard: FC<Props> = ({
  plan,
  isSelected,
  isCurrent,
  isUpgradable,
  onPress,
  enterAnim,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { onIn, onOut, pressScale } = usePressScale();
  const selBorder = useRef(new Animated.Value(isSelected ? 1 : 0)).current;

  const PLAN_META = getPlanMeta(Colors, plan);

  const meta = PLAN_META[plan.code];

  useEffect(() => {
    const animated = Animated.timing(selBorder, {
      toValue: isSelected ? 1 : 0,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animated.start();
    return () => animated.stop();
  }, [isSelected, selBorder]);

  const onPressIn = () => {
    if (!isUpgradable) return;
    onIn();
  };

  const borderColor = selBorder.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.tabBorder, meta.accentSolid],
  });

  const isPro = plan.code === 'PRO';

  return (
    <TouchableWithoutFeedback
      onPress={isUpgradable ? onPress : undefined}
      onPressIn={onPressIn}
      onPressOut={onOut}
    >
      <Animated.View
        style={{
          opacity: enterAnim,
          transform: [
            { scale: pressScale },
            {
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(30), 0],
              }),
            },
          ],
          marginBottom: rs.verticalScale(16),
        }}
      >
        <Animated.View
          style={[
            styles.card,
            isPro && styles.cardPro,
            isCurrent && styles.cardCurrent,
            { borderColor },
          ]}
        >
          <LinearGradient
            colors={[...meta.accent, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topBar}
          />

          <View style={styles.badgeRow}>
            <PlanBadge plan={plan.code} size="md" />
            {isCurrent && (
              <View style={styles.currentPill}>
                <Text style={styles.currentPillText}>Current Plan</Text>
              </View>
            )}
            {isPro && !isCurrent && (
              <LinearGradient
                colors={Colors.goldGradientFade}
                style={styles.bestPill}
              >
                <Text style={styles.bestPillText}>✦ Best Value</Text>
              </LinearGradient>
            )}
          </View>

          <Text style={[styles.planName, isPro && { color: Colors.gold }]}>
            {plan.name}
          </Text>
          <Text style={styles.tagline}>{meta.tagline}</Text>

          <View style={styles.priceRow}>
            <Text style={[styles.price, isPro && { color: Colors.gold }]}>
              {formatPrice(plan.price)}
            </Text>
            <View style={styles.priceMeta}>
              <Text style={styles.priceNote}>
                /{plan.durationMonths} months
              </Text>
              <Text style={styles.pricePerMonth}>
                ≈ ₹{Math.round(plan.price / plan.durationMonths)}/mo
              </Text>
            </View>
          </View>

          <LinearGradient
            colors={['transparent', meta.accentSolid + '44', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.divider}
          />

          <View style={styles.features}>
            {meta.features.map((f, i) => (
              <View key={i} style={styles.featureRow}>
                <View
                  style={[
                    styles.featureIconWrap,
                    isPro && styles.featureIconWrapPro,
                  ]}
                >
                  {f.icon}
                </View>
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>

          {isUpgradable && (
            <View
              style={[
                styles.selectRow,
                isSelected && styles.selectRow,
                !isSelected && styles.notSelected,
              ]}
            >
              <View
                style={[
                  styles.radioOuter,
                  isSelected && { borderColor: meta.accentSolid },
                ]}
              >
                {isSelected && (
                  <View
                    style={[
                      styles.radioDot,
                      { backgroundColor: meta.accentSolid },
                    ]}
                  />
                )}
              </View>
              <Text
                style={[
                  styles.selectText,
                  isSelected && { color: meta.accentSolid },
                ]}
              >
                {isSelected ? 'Selected' : 'Select this plan'}
              </Text>
            </View>
          )}

          {!isUpgradable && !isCurrent && (
            <View style={styles.lockedOverlay} pointerEvents="none">
              <Text style={styles.lockedText}>Not available</Text>
            </View>
          )}
        </Animated.View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

export default UpgradePlanCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(22),
      borderWidth: 1.5,
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.18,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(6) },
      elevation: 6,
    },
    selected: {
      opacity: 1,
    },
    notSelected: {
      opacity: 0.4,
    },
    cardPro: {
      shadowColor: Colors.gold,
      shadowOpacity: 0.16,
      shadowRadius: rs.scale(24),
      shadowOffset: { width: 0, height: rs.verticalScale(8) },
      elevation: 10,
    },
    cardCurrent: { opacity: 0.7 },
    topBar: { height: rs.verticalScale(3) },

    badgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
      paddingHorizontal: rs.scale(18),
      paddingTop: rs.verticalScale(16),
      marginBottom: rs.verticalScale(10),
    },
    currentPill: {
      backgroundColor: Colors.verPillBg,
      borderWidth: 1,
      borderColor: Colors.verPillBorder,
      borderRadius: rs.scale(20),
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(2),
    },
    currentPillText: {
      fontSize: rs.font(10),
      fontFamily: Fonts.SemiBold,
      color: Colors.success,
    },
    bestPill: {
      borderRadius: rs.scale(20),
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(3),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
    },
    bestPillText: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },

    planName: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      paddingHorizontal: rs.scale(18),
    },
    tagline: {
      fontSize: rs.font(12.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      paddingHorizontal: rs.scale(18),
      marginTop: rs.verticalScale(3),
      marginBottom: rs.verticalScale(14),
    },

    priceRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: rs.scale(8),
      paddingHorizontal: rs.scale(18),
      marginBottom: rs.verticalScale(14),
    },
    price: {
      fontSize: rs.font(32),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      lineHeight: rs.font(36),
    },
    priceMeta: { paddingBottom: rs.verticalScale(2) },
    priceNote: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    pricePerMonth: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Medium,
      color: Colors.textSecondary,
    },

    divider: {
      height: rs.verticalScale(1),
      marginHorizontal: rs.scale(18),
      marginBottom: rs.verticalScale(16),
    },

    features: {
      paddingHorizontal: rs.scale(18),
      gap: rs.verticalScale(10),
      marginBottom: rs.verticalScale(16),
    },
    featureRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(10),
    },
    featureIconWrap: {
      width: rs.scale(32),
      height: rs.scale(32),
      borderRadius: rs.scale(9),
      backgroundColor: Colors.iconBgU,
      borderWidth: 1,
      borderColor: Colors.iconBorderU,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    featureIconWrapPro: {
      backgroundColor: Colors.goldBg,
      borderColor: Colors.goldBorder,
    },
    featureIcon: { fontSize: rs.font(16) },
    featureText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      flex: 1,
    },

    selectRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
      paddingHorizontal: rs.scale(18),
      paddingBottom: rs.verticalScale(16),
    },
    radioOuter: {
      width: rs.scale(20),
      height: rs.scale(20),
      borderRadius: rs.scale(10),
      borderWidth: 2,
      borderColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioDot: {
      width: rs.scale(9),
      height: rs.scale(9),
      borderRadius: rs.scale(4.5),
    },
    selectText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.textMuted,
    },

    lockedOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: Colors.btnOverlay,
      borderRadius: rs.moderateScale(22),
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingBottom: rs.verticalScale(16),
    },
    lockedText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Medium,
      color: Colors.textMuted,
    },
  });
