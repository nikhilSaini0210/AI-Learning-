import {
  Animated,
  Easing,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { SimpleLayout } from '../../components/layout';
import {
  EmptyState,
  EmptyView,
  ErrorState,
  Navbar,
  ScoreBoatLoader,
} from '../../components/ui';
import { navigate, rs } from '../../utils';
import { useApi, useAuth, useTheme } from '../../hooks';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import PlanBadge from '../../components/ui/PlanBadge';
import {
  AIBanner,
  AlreadyPro,
  ComparisonTable,
  CTAButton,
  UpgradePlanCard,
} from '../../components/profile';
import { PlanCode } from '../../components/profile';
import { universalStyles } from '../../styles';
import { Plans } from '../../api';
import { Crown, RocketIcon } from '../../assets/icons';
import { onboardingApi } from '../../api/onboardingApi';
import { routes } from '../../navigation';

const getUpgradablePlans = (current: PlanCode, plans: Plans[]): Plans[] => {
  if (current === 'FREE') return plans.filter(p => p.code !== 'FREE');
  if (current === 'TRY') return plans.filter(p => p.code === 'PRO');
  return [];
};

const UpgradePlanScreen: FC = () => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const { user } = useAuth();
  const currentPlan = user?.planType ?? 'FREE';
  const isPro = currentPlan === 'PRO';

  const [upgradable, setUpgradable] = useState<Plans[]>([]);
  const [selected, setSelected] = useState<Plans | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const heroAnim = useRef(new Animated.Value(0)).current;
  const heroSlide = useRef(new Animated.Value(-rs.verticalScale(18))).current;
  const card0Anim = useRef(new Animated.Value(0)).current;
  const card1Anim = useRef(new Animated.Value(0)).current;
  const aiAnim = useRef(new Animated.Value(0)).current;
  const tableAnim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;
  const proAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.stagger(65, [
      Animated.parallel([
        Animated.timing(heroAnim, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(heroSlide, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      ...(isPro
        ? [
            Animated.spring(proAnim, {
              toValue: 1,
              friction: 7,
              tension: 60,
              useNativeDriver: true,
            }),
          ]
        : [
            Animated.spring(card0Anim, {
              toValue: 1,
              friction: 7,
              tension: 65,
              useNativeDriver: true,
            }),
            Animated.spring(card1Anim, {
              toValue: 1,
              friction: 7,
              tension: 65,
              useNativeDriver: true,
            }),
            Animated.timing(aiAnim, {
              toValue: 1,
              duration: 300,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(tableAnim, {
              toValue: 1,
              duration: 300,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(ctaAnim, {
              toValue: 1,
              duration: 300,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
          ]),
    ]);
    animated.start();
    return () => animated.stop();
  }, [
    aiAnim,
    card0Anim,
    card1Anim,
    ctaAnim,
    heroAnim,
    heroSlide,
    isPro,
    proAnim,
    tableAnim,
  ]);

  const cardAnims = [card0Anim, card1Anim];

  const {
    data: plans,
    loading,
    error: plansError,
    execute: fetchPlans,
  } = useApi<Plans[]>(onboardingApi.getPlans, {
    immediate: true,
    errorToast: true,
    onSuccess: p => {
      if (p.length > 0) {
        const upgradablePlans = getUpgradablePlans(currentPlan, p);
        setUpgradable(upgradablePlans);
        setSelected(upgradablePlans[0]);
      }
      setRefreshing(false);
    },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPlans();
  }, [fetchPlans]);

  const handleContinue = useCallback(async () => {
    if (!selected) {
      return;
    }

    navigate(routes.Payment, { iPlan: selected });
  }, [selected]);

  const heroTitle = isPro
    ? "You're on Pro"
    : currentPlan === 'TRY'
    ? 'Upgrade to Pro'
    : 'Choose Your Plan';

  const heroSubtitle = isPro
    ? 'You already have the best plan available.'
    : currentPlan === 'TRY'
    ? 'Unlock the full ScoreBoat experience'
    : 'Start your AI-powered exam prep journey';

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        title="Plans"
        children={<EmptyView />}
        style={universalStyles.navbar}
        textStyle={universalStyles.navBerText}
      />

      {loading ? (
        <View style={universalStyles.loaderContainer}>
          <ScoreBoatLoader />
        </View>
      ) : plansError ? (
        <View style={universalStyles.paddingHorizontal}>
          <ErrorState
            message={plansError.message ?? 'Failed to load plans'}
            onPress={fetchPlans}
          />
        </View>
      ) : (plans ?? []).length === 0 ? (
        <View style={universalStyles.paddingHorizontal}>
          <EmptyState message="No plans available right now." />
        </View>
      ) : (
        <>
          <ScrollView
            style={universalStyles.flex}
            contentContainerStyle={[
              universalStyles.scrollContent,
              isPro && { paddingBottom: rs.verticalScale(40) },
            ]}
            showsVerticalScrollIndicator={false}
            bounces={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={Colors.gold}
                colors={[Colors.gold]}
              />
            }
          >
            <Animated.View
              style={[
                s.hero,
                universalStyles.marginUniTop,
                { opacity: heroAnim, transform: [{ translateY: heroSlide }] },
              ]}
            >
              <LinearGradient
                colors={Colors.gradientGoldHighlight}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={s.heroHairline}
              />
              <View style={s.heroInner}>
                <View style={s.heroLeft}>
                  <PlanBadge
                    plan={currentPlan}
                    size="sm"
                    style={{
                      marginBottom: rs.verticalScale(8),
                      width: rs.wp(15),
                    }}
                  />
                  <Text style={s.heroTitle}>{heroTitle}</Text>
                  <Text style={s.heroSubtitle}>{heroSubtitle}</Text>
                </View>
                {isPro ? (
                  <Crown s={rs.scale(50)} />
                ) : (
                  <RocketIcon s={rs.scale(50)} />
                )}
              </View>
            </Animated.View>

            {isPro ? (
              <AlreadyPro enterAnim={proAnim} />
            ) : (
              <>
                {(plans ?? []).map((plan, i) => {
                  if (plan.code === 'FREE') return null;
                  const isUpgradable = upgradable.some(
                    u => u.code === plan.code,
                  );
                  const isCurrent = plan.code === currentPlan;
                  return (
                    <UpgradePlanCard
                      key={plan._id}
                      plan={plan}
                      isSelected={selected?._id === plan._id}
                      isCurrent={isCurrent}
                      isUpgradable={isUpgradable}
                      onPress={() => setSelected(plan)}
                      enterAnim={cardAnims[i] ?? card0Anim}
                    />
                  );
                })}

                <AIBanner enterAnim={aiAnim} />

                <Animated.View
                  style={{
                    opacity: tableAnim,
                    transform: [
                      {
                        translateY: tableAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [rs.verticalScale(12), 0],
                        }),
                      },
                    ],
                  }}
                >
                  <View style={s.sectionHeader}>
                    <View style={s.sectionDot} />
                    <Text style={s.sectionTitle}>Plan Comparison</Text>
                  </View>
                </Animated.View>
                {plans && (
                  <ComparisonTable
                    enterAnim={tableAnim}
                    currentPlan={currentPlan}
                    plans={plans}
                  />
                )}

                <View style={{ height: rs.verticalScale(130) }} />
              </>
            )}
          </ScrollView>

          {!isPro && (
            <CTAButton
              selected={selected}
              status={'idle'}
              onPress={handleContinue}
              enterAnim={ctaAnim}
            />
          )}
        </>
      )}
    </SimpleLayout>
  );
};

export default UpgradePlanScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    hero: {
      marginBottom: rs.verticalScale(18),
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(20),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.07,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 6,
    },
    heroHairline: { height: rs.verticalScale(1.5) },
    heroInner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: rs.scale(18),
    },
    heroLeft: {
      flex: 1,
    },
    heroTitle: {
      fontSize: rs.font(20),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(4),
    },
    heroSubtitle: {
      fontSize: rs.font(12.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },

    scroll: {
      flexGrow: 1,
      paddingTop: rs.verticalScale(4),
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
    flex: { flex: 1 },
  });
