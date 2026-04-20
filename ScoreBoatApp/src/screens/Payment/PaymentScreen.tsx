import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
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
import { rs, safePop } from '../../utils';
import { EmptyView, Navbar, PlanBadge } from '../../components/ui';
import { universalStyles } from '../../styles';
import { useRoute } from '@react-navigation/native';
import { PaymentRoutePros } from '../../navigation';
import LinearGradient from 'react-native-linear-gradient';
import {
  CouponInput,
  FeatureRow,
  ProceedPayment,
} from '../../components/payment';
import { useCoupon, useRazorpayPayment, useTheme } from '../../hooks';
import { AppColors, Fonts } from '../../constants';
import { userApi } from '../../api';
import { FeedbackModal } from '../../components/modal';
import { getModalConfig } from './helper';
import {
  CalendarIcon,
  ClipBoardIcon,
  FlashCardIcon,
  TargetIcon,
  TrophyIcon,
} from '../../assets/icons';

const PaymentScreen: FC = () => {
  const route = useRoute<PaymentRoutePros>();
  const { iPlan } = route?.params;
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const [showModal, setShowModal] = useState(false);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(40)).current;
  const couponAnim = useRef(new Animated.Value(0)).current;

  const coupon = useCoupon(iPlan?._id ?? '', iPlan?.price ?? 0);

  const { initiate, retry, status, error, reset } = useRazorpayPayment();

  useEffect(() => {
    const animated = Animated.stagger(120, [
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.parallel([
        Animated.timing(cardAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        Animated.timing(cardSlide, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
      ]),
      Animated.timing(couponAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]);

    animated.start();

    return () => {
      animated.stop();
    };
  }, [cardAnim, cardSlide, couponAnim, headerAnim]);

  const features = [
    {
      icon: <FlashCardIcon s={rs.font(15)} c={Colors.flashCard} />,
      label: 'Flash Cards / Week',
      value: `${iPlan.flashCardsPerWeek}`,
      delay: 300,
    },
    {
      icon: <ClipBoardIcon s={rs.font(15)} c={Colors.mock} />,
      label: 'Mock Tests / Month',
      value: `${iPlan.mockTestsPerMonth}`,
      delay: 400,
    },
    {
      icon: <TrophyIcon s={rs.font(15)} c={Colors.exam} />,
      label: 'Exams / Month',
      value: `${iPlan.examsPerMonth}`,
      delay: 500,
    },
    {
      icon: <CalendarIcon s={rs.font(15)} c={Colors.gold} />,
      label: 'Duration',
      value: `${iPlan.durationMonths} mo`,
      delay: 600,
    },
    {
      icon: <TargetIcon s={rs.font(15)} c={Colors.error} />,
      label: 'Question Formats',
      value: iPlan.questionFormats.join(', '),
      delay: 700,
    },
  ];

  useEffect(() => {
    if (status === 'success' || status === 'failed' || status === 'cancelled') {
      setShowModal(true);
    }
  }, [status]);

  const handleModalClose = useCallback(async () => {
    const wasSuccess = status === 'success';
    setShowModal(false);
    reset();
    if (wasSuccess) {
      safePop(2);
      await userApi.getProfile();
    }
  }, [status, reset]);

  const handleRetry = useCallback(() => {
    setShowModal(false);
    reset();
    if (
      error?.code === 'ORDER_CREATE_FAILED' ||
      error?.code === 'NETWORK_ERROR'
    ) {
      if (iPlan) {
        initiate(iPlan.code);
      }
    } else {
      retry();
    }
  }, [reset, error?.code, iPlan, initiate, retry]);

  const handleUpgrade = useCallback(async () => {
    if (!iPlan) {
      return;
    }

    initiate(iPlan.code, coupon.couponCode);
  }, [iPlan, initiate, coupon]);

  const modalConfig = useMemo(
    () =>
      getModalConfig({
        status,
        plan: iPlan,
        error,
        Colors,
        handleModalClose,
        handleRetry,
      }),
    [Colors, error, handleModalClose, handleRetry, iPlan, status],
  );

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        withSubTitle={true}
        title="UPGRADE YOUR LEARNING"
        subtitle={iPlan.name}
        subTitleStyle={styles.planName}
        children={<EmptyView />}
        style={universalStyles.navbar}
        textStyle={[universalStyles.navBerText, styles.tagline]}
      />

      <KeyboardAvoidingView
        style={universalStyles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={
          Platform.OS === 'ios' ? 0 : rs.verticalScale(16)
        }
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <Animated.View
            style={{
              opacity: cardAnim,
              transform: [{ translateY: cardSlide }],
            }}
          >
            <LinearGradient
              colors={Colors.gradientBg}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.card}
            >
              <View style={styles.proBadge}>
                <PlanBadge plan={iPlan.code} size="sm" />
              </View>

              <View style={styles.priceRow}>
                <Text style={styles.price}>{`₹ ${iPlan.price}`}</Text>
                <View style={styles.priceMeta}>
                  <Text
                    style={styles.priceUnit}
                  >{`/${iPlan.durationMonths} months`}</Text>
                  <Text style={styles.priceMonthly}>
                    ≈ ₹{(iPlan.price / iPlan.durationMonths).toFixed(0)}/mo
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {features.map((f, idx) => (
                <FeatureRow
                  key={f.label}
                  {...f}
                  isLast={idx === features.length - 1}
                />
              ))}
            </LinearGradient>
          </Animated.View>

          <Animated.View style={[styles.couponWrap, { opacity: couponAnim }]}>
            <CouponInput coupon={coupon} />
          </Animated.View>

          <View style={{ height: rs.verticalScale(130) }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <ProceedPayment
        enterAnim={couponAnim}
        selected={{
          price: coupon.status === 'valid' ? coupon.finalPrice : iPlan.price,
          duration: iPlan.durationMonths,
        }}
        status={status}
        onPress={handleUpgrade}
      />

      <FeedbackModal
        visible={showModal}
        type={modalConfig.type}
        icon={modalConfig.icon}
        heading={modalConfig.heading}
        subheading={modalConfig.subheading}
        actionLabel={modalConfig.actionLabel}
        secondaryLabel={modalConfig.secondary}
        onAction={modalConfig.action}
        onSecondary={handleModalClose}
        onClose={handleModalClose}
        dismissable={status !== 'verifying'}
      />
    </SimpleLayout>
  );
};

export default PaymentScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    scroll: {
      flexGrow: 1,
      paddingHorizontal: rs.wp(2),
      paddingVertical: rs.verticalScale(16),
    },
    header: {
      marginBottom: rs.verticalScale(16),
      alignItems: 'center',
    },
    tagline: {
      fontSize: rs.font(10),
      letterSpacing: 3,
      color: Colors.shadowAccent,
      textTransform: 'uppercase',
    },
    planName: {
      fontSize: rs.font(15),
      color: Colors.textPrimary,
      letterSpacing: 0.5,
    },

    card: {
      borderRadius: rs.scale(24),
      padding: rs.wp(5),
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      shadowColor: Colors.shadowAccent,
      shadowOpacity: 0.3,
      shadowRadius: rs.scale(30),
      shadowOffset: { width: 0, height: 8 },
    },

    proBadge: {
      alignSelf: 'flex-start',
      marginBottom: rs.verticalScale(12),
    },

    priceRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: rs.verticalScale(16),
    },
    price: {
      color: Colors.textPrimary,
      fontSize: rs.font(20),
      fontFamily: Fonts.Bold,
      lineHeight: rs.font(26),
      letterSpacing: -1,
    },
    priceMeta: {
      marginLeft: rs.wp(2),
      justifyContent: 'center',
      paddingBottom: rs.verticalScale(4),
    },
    priceUnit: {
      color: Colors.textSecondary,
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
    },
    priceMonthly: {
      color: Colors.textSecondary,
      fontSize: rs.font(11),
      marginTop: rs.verticalScale(2),
      fontFamily: Fonts.Regular,
    },

    divider: {
      height: 1,
      backgroundColor: Colors.borderDarkBlue,
      marginBottom: rs.verticalScale(12),
    },

    couponWrap: {
      marginTop: rs.verticalScale(20),
      marginBottom: rs.verticalScale(16),
    },
  });
