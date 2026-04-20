import {
  Animated,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useMemo } from 'react';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { formatPrice, rs } from '../../utils';
import { PaymentStatus, usePressScale, useTheme } from '../../hooks';
import { universalStyles } from '../../styles';
import { ArrowRightThin } from '../../assets/icons';

interface Selected {
  price: number;
  duration: number;
}

interface Props {
  selected: Selected | null;
  status: PaymentStatus;
  onPress: () => void;
  enterAnim: Animated.Value;
}

const ProceedPayment: FC<Props> = ({
  selected,
  status,
  onPress,
  enterAnim,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { onIn, onOut, pressScale } = usePressScale();
  const isLoading =
    status === 'creating' || status === 'processing' || status === 'verifying';
  const active = Boolean(selected) && !isLoading;

  const loadingLabel: Partial<Record<PaymentStatus, string>> = {
    creating: 'Creating order…',
    processing: 'Opening payment…',
    verifying: 'Verifying payment…',
  };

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
                outputRange: [rs.verticalScale(30), 0],
              }),
            },
            { scale: pressScale },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={Colors.gradientBg}
        style={styles.fadeTop}
        pointerEvents="none"
      />
      <View style={styles.inner}>
        <TouchableWithoutFeedback
          onPress={active ? onPress : undefined}
          onPressIn={onIn}
          onPressOut={onOut}
        >
          <View style={[styles.btn, !active && styles.btnDisabled]}>
            <LinearGradient
              colors={
                active ? Colors.gradientMainInactive : Colors.gradientDisabled
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.btnGrad}
            >
              {isLoading ? (
                <Text style={[styles.btnText, styles.loadingText]}>
                  {loadingLabel[status] ?? 'Processing…'}
                </Text>
              ) : selected ? (
                <>
                  <View style={universalStyles.iconTextCon}>
                    <Text style={styles.btnText}>Proceed to Payment</Text>
                    <ArrowRightThin
                      c={Colors.bgDeep}
                      s={rs.font(16)}
                      styles={{ marginBottom: rs.verticalScale(2.5) }}
                    />
                  </View>
                  <Text style={[styles.btnText]}>
                    {formatPrice(selected.price)} · {selected.duration} months
                  </Text>
                </>
              ) : (
                <Text style={[styles.btnText, { color: Colors.textMuted }]}>
                  Select a plan above
                </Text>
              )}
            </LinearGradient>
          </View>
        </TouchableWithoutFeedback>
        <Text style={styles.note}>Secure payment · Cancel anytime</Text>
      </View>
    </Animated.View>
  );
};

export default ProceedPayment;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
    },
    fadeTop: { height: rs.verticalScale(28) },
    inner: {
      backgroundColor: Colors.bgDeep,
      paddingHorizontal: rs.wp(2),
      paddingBottom: rs.verticalScale(28),
      paddingTop: rs.verticalScale(4),
    },
    btn: {
      borderRadius: rs.moderateScale(16),
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.4,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 8,
    },
    btnDisabled: { shadowOpacity: 0, elevation: 0 },
    btnGrad: {
      paddingVertical: rs.verticalScale(16),
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.verticalScale(2),
    },
    btnText: {
      fontSize: rs.font(16),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
      opacity: 0.85,
    },
    note: {
      textAlign: 'center',
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(8),
    },
    loadingText: {
      opacity: 0.3,
      color: Colors.textPrimary,
    },
  });
