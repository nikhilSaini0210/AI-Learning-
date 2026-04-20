import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useCallback, useEffect, useMemo, useRef } from 'react';
import { UseCouponResult, useTheme } from '../../hooks';
import { formatINR, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { universalStyles } from '../../styles';
import LinearGradient from 'react-native-linear-gradient';
import { CheckIcon } from '../../assets/icons';

interface Props {
  coupon: UseCouponResult;
}

const CouponInput: FC<Props> = ({ coupon }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const {
    code,
    setCode,
    apply,
    reset,
    status,
    isLoading,
    discount,
    finalPrice,
    savings,
    errorMsg,
  } = coupon;

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const successAnim = useRef(new Animated.Value(0)).current;
  const errorHeight = useRef(new Animated.Value(0)).current;

  const shake = useCallback(() => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 8,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -8,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 5,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -5,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [shakeAnim]);

  useEffect(() => {
    if (status === 'error') {
      shake();
      Animated.timing(errorHeight, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(errorHeight, {
        toValue: 0,
        duration: 160,
        useNativeDriver: false,
      }).start();
    }
  }, [status, shake, errorHeight]);

  useEffect(() => {
    if (status === 'valid') {
      successAnim.setValue(0);
      Animated.spring(successAnim, {
        toValue: 1,
        friction: 6,
        tension: 70,
        useNativeDriver: true,
      }).start();
    }
  }, [status, successAnim]);

  const isValid = status === 'valid';
  const isLocked = isValid;
  const inputColor =
    status === 'error'
      ? Colors.error
      : isLocked
      ? Colors.success
      : Colors.tabBorder;

  const errorMaxH = errorHeight.interpolate({
    inputRange: [0, 1],
    outputRange: [0, rs.verticalScale(28)],
  });

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: Colors.textSecondary }]}>
        Have a coupon code?
      </Text>
      <Animated.View
        style={[
          styles.row,
          {
            borderColor: inputColor,
            backgroundColor: Colors.bgInput,
            transform: [{ translateX: shakeAnim }],
          },
        ]}
      >
        <TextInput
          value={code}
          onChangeText={setCode}
          placeholder="ENTER CODE"
          placeholderTextColor={Colors.textMuted}
          autoCapitalize="characters"
          autoCorrect={false}
          editable={!isLocked && !isLoading}
          style={[styles.input, { color: Colors.textPrimary }]}
          returnKeyType="done"
          onSubmitEditing={apply}
          maxLength={20}
        />

        {isValid ? (
          <TouchableOpacity
            onPress={reset}
            style={styles.removeBtn}
            activeOpacity={0.7}
          >
            <Text style={[styles.removeText, { color: Colors.error }]}>
              Remove
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={apply}
            disabled={isLoading || !code.trim()}
            style={[
              styles.applyBtn,
              {
                backgroundColor: code.trim() ? Colors.gold : Colors.tabBorder,
              },
              isLoading ? styles.op1 : styles.op2,
            ]}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={Colors.bgDeep} />
            ) : (
              <Text style={[styles.applyText, { color: Colors.bgDeep }]}>
                Apply
              </Text>
            )}
          </TouchableOpacity>
        )}
      </Animated.View>

      {errorMsg && (
        <Animated.View
          style={[{ maxHeight: errorMaxH }, universalStyles.overFlow]}
        >
          <Text style={[styles.errorText, { color: Colors.error }]}>
            {errorMsg}
          </Text>
        </Animated.View>
      )}

      {isValid && discount && (
        <Animated.View
          style={[
            styles.successWrap,
            {
              opacity: successAnim,
              transform: [
                {
                  scale: successAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.94, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={Colors.conceptBgGradient}
            style={[styles.successCard, { borderColor: Colors.successBgF }]}
          >
            <View style={styles.successTop}>
              <View
                style={[
                  styles.couponBadge,
                  { backgroundColor: Colors.success + '18' },
                ]}
              >
                <Text style={[styles.couponCode, { color: Colors.success }]}>
                  {code.trim().toUpperCase()}
                </Text>
              </View>
              <View style={universalStyles.iconTextCon}>
                <CheckIcon c={Colors.success} s={rs.font(13)} />
                <Text style={[styles.successLabel, { color: Colors.success }]}>
                  Applied
                </Text>
              </View>
            </View>
            <View style={styles.priceRows}>
              <View style={styles.priceRow}>
                <Text
                  style={[
                    styles.priceRowLabel,
                    { color: Colors.textSecondary },
                  ]}
                >
                  Original price
                </Text>
                <Text style={[styles.priceRowVal, styles.textDeco]}>
                  {formatINR(finalPrice + savings)}
                </Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={[styles.priceRowLabel, { color: Colors.success }]}>
                  Discount (
                  {discount.discountType === 'PERCENTAGE'
                    ? `${discount.discountValue}% OFF`
                    : `₹${discount.discountValue} OFF`}
                  )
                </Text>
                <Text style={[styles.priceRowVal, { color: Colors.success }]}>
                  -{formatINR(savings)}
                </Text>
              </View>
              <LinearGradient
                colors={Colors.successGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.priceDivider}
              />
              <View style={styles.priceRow}>
                <Text
                  style={[
                    styles.priceRowLabel,
                    { color: Colors.textPrimary, fontFamily: Fonts.Bold },
                  ]}
                >
                  Final price
                </Text>
                <Text
                  style={[
                    styles.priceRowVal,
                    {
                      color: Colors.gold,
                      fontFamily: Fonts.Bold,
                      fontSize: rs.font(16),
                    },
                  ]}
                >
                  {formatINR(finalPrice)}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>
      )}
    </View>
  );
};

export default CouponInput;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      marginBottom: rs.verticalScale(18),
    },
    label: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      marginBottom: rs.verticalScale(10),
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1.5,
      borderRadius: rs.moderateScale(14),
      overflow: 'hidden',
      height: rs.verticalScale(52),
    },
    input: {
      flex: 1,
      paddingHorizontal: rs.scale(14),
      fontSize: rs.font(14),
      fontFamily: Fonts.Bold,
      letterSpacing: rs.scale(1.5),
    },
    applyBtn: {
      paddingHorizontal: rs.scale(18),
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    applyText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
    },
    removeBtn: {
      paddingHorizontal: rs.scale(16),
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    removeText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
    },
    errorText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      paddingTop: rs.verticalScale(5),
      paddingLeft: rs.scale(4),
    },
    successWrap: {
      marginTop: rs.verticalScale(10),
    },
    successCard: {
      borderRadius: rs.moderateScale(14),
      borderWidth: 1,
      padding: rs.scale(14),
    },
    successTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: rs.verticalScale(12),
    },
    couponBadge: {
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(4),
      borderRadius: rs.scale(8),
    },
    couponCode: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      letterSpacing: rs.scale(1.5),
    },
    successLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
    },
    priceRows: {
      gap: rs.verticalScale(8),
    },
    priceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    priceRowLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
    },
    priceRowVal: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
    },
    textDeco: {
      color: Colors.textSecondary,
      textDecorationLine: 'line-through',
      textDecorationColor: Colors.error,
    },
    priceDivider: {
      height: 1,
      marginVertical: rs.verticalScale(4),
    },
    op1: {
      opacity: 0.7,
    },
    op2: {
      opacity: 1,
    },
  });
