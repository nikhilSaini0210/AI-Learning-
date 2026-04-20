import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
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
import { formatDiscount, getDaysLeft, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';
import { Coupon } from '../../api';
import { CARD_GAP, CARD_W } from './contsants';
import LinearGradient from 'react-native-linear-gradient';
import { CircleIcon } from '../../assets/icons';
import Clipboard from '@react-native-clipboard/clipboard';

interface Props {
  item: Coupon;
  index: number;
}

const CouponCard: FC<Props> = ({ item, index }) => {
  const { Colors } = useTheme();
  const cc = useMemo(() => getStyles(Colors), [Colors]);
  const [copied, setCopied] = useState(false);
  const copyAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.spring(cardAnim, {
      toValue: 1,
      friction: 7,
      tension: 65,
      delay: index * 80,
      useNativeDriver: true,
    });
    animated.start();

    return () => animated.stop();
  }, [cardAnim, index]);

  const handleCopy = useCallback(() => {
    Clipboard.setString(item.code);
    setCopied(true);
    Animated.sequence([
      Animated.timing(copyAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.delay(1200),
      Animated.timing(copyAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => setCopied(false));
  }, [item.code, copyAnim]);

  const { label: expiryLabel, urgent } = getDaysLeft(item.expiresAt);

  const discountLabel = formatDiscount(
    item.discountType,
    item.discountValue,
    item.maxDiscount,
  );

  const accentColor =
    item.discountType === 'PERCENTAGE' ? Colors.gold : Colors.bgAccent;

  const accentDim =
    item.discountType === 'PERCENTAGE' ? Colors.goldBg : Colors.bgDot;

  return (
    <Animated.View
      style={[
        { width: CARD_W, marginRight: CARD_GAP },
        {
          opacity: cardAnim,
          transform: [
            {
              translateY: cardAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(20), 0],
              }),
            },
          ],
        },
      ]}
    >
      <View
        style={[
          cc.card,
          {
            backgroundColor: Colors.bgDarkBlue,
            borderColor: Colors.borderDarkBlue,
          },
        ]}
      >
        <LinearGradient
          colors={[accentColor, accentColor + '66', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={cc.topBar}
        />

        <View style={cc.headerRow}>
          <View
            style={[
              cc.discountBadge,
              { backgroundColor: accentDim, borderColor: accentColor + '44' },
            ]}
          >
            <Text style={[cc.discountText, { color: accentColor }]}>
              {discountLabel}
            </Text>
          </View>
          <View
            style={[
              cc.expiryBadge,
              {
                backgroundColor: urgent
                  ? Colors.destructiveBg
                  : Colors.successBg,
              },
            ]}
          >
            <CircleIcon
              s={rs.scale(5)}
              c={urgent ? Colors.error : Colors.success}
            />
            <Text
              style={[
                cc.expiryText,
                { color: urgent ? Colors.error : Colors.success },
              ]}
            >
              {expiryLabel}
            </Text>
          </View>
        </View>

        <Text
          style={[cc.title, { color: Colors.textPrimary }]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        <Text
          style={[cc.desc, { color: Colors.textSecondary }]}
          numberOfLines={3}
        >
          {item.description}
        </Text>

        <View style={[cc.dashed, { borderColor: Colors.tabBorder }]} />

        <View style={cc.codeRow}>
          <View
            style={[
              cc.perfCircle,
              cc.perfLeft,
              { backgroundColor: Colors.bgCard, borderColor: Colors.tabBorder },
            ]}
          />

          <View
            style={[
              cc.codePill,
              {
                backgroundColor: accentDim,
                borderColor: accentColor + '55',
              },
            ]}
          >
            <Text style={[cc.codeText, { color: accentColor }]}>
              {item.code}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleCopy}
            activeOpacity={0.7}
            style={[
              cc.copyBtn,
              {
                backgroundColor: copied ? Colors.success + '20' : accentDim,
                borderColor: copied
                  ? Colors.success + '66'
                  : accentColor + '44',
              },
            ]}
          >
            <Animated.Text
              style={[
                cc.copyBtnText,
                cc.pa,
                {
                  color: copied ? Colors.success : accentColor,
                  opacity: copyAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 0],
                  }),
                },
              ]}
            >
              TAP TO COPY
            </Animated.Text>
            <Animated.Text
              style={[
                cc.copyBtnText,
                {
                  color: Colors.success,
                  opacity: copyAnim,
                },
              ]}
            >
              ✓ COPIED!
            </Animated.Text>
          </TouchableOpacity>

          <View
            style={[
              cc.perfCircle,
              cc.perfRight,
              { backgroundColor: Colors.bgCard, borderColor: Colors.tabBorder },
            ]}
          />
        </View>
        {item.minPurchase > 0 && (
          <Text style={[cc.minPurchase, { color: Colors.textMuted }]}>
            Min. purchase: ₹{item.minPurchase}
          </Text>
        )}
      </View>
    </Animated.View>
  );
};

export default CouponCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      borderRadius: rs.moderateScale(18),
      borderWidth: 1,
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.12,
      shadowRadius: rs.scale(10),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
      elevation: 4,
      paddingBottom: rs.verticalScale(14),
    },
    topBar: {
      height: rs.verticalScale(3),
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: rs.scale(14),
      paddingTop: rs.verticalScale(12),
      marginBottom: rs.verticalScale(8),
    },
    discountBadge: {
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(4),
      borderRadius: rs.scale(8),
      borderWidth: 1,
    },
    discountText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      letterSpacing: rs.scale(0.3),
    },
    expiryBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(4),
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(3),
      borderRadius: rs.scale(6),
    },
    expiryText: {
      fontSize: rs.font(10.5),
      fontFamily: Fonts.SemiBold,
    },
    title: {
      fontSize: rs.font(14.5),
      fontFamily: Fonts.Bold,
      paddingHorizontal: rs.scale(14),
      marginBottom: rs.verticalScale(3),
    },
    desc: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      paddingHorizontal: rs.scale(14),
      lineHeight: rs.font(17),
      marginBottom: rs.verticalScale(12),
    },
    dashed: {
      borderTopWidth: 1,
      borderStyle: 'dashed',
      marginHorizontal: rs.scale(18),
      marginBottom: rs.verticalScale(12),
    },
    codeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: rs.scale(14),
      gap: rs.scale(8),
    },
    perfCircle: {
      position: 'absolute',
      width: rs.scale(16),
      height: rs.scale(16),
      borderRadius: rs.scale(8),
      borderWidth: 1,
      top: rs.verticalScale(-8),
      zIndex: 1,
    },
    perfLeft: {
      left: -rs.scale(8),
    },
    perfRight: {
      right: -rs.scale(8),
    },
    codePill: {
      paddingHorizontal: rs.scale(12),
      paddingVertical: rs.verticalScale(7),
      borderRadius: rs.scale(8),
      borderWidth: 1.5,
      borderStyle: 'dashed',
    },
    codeText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      letterSpacing: rs.scale(2),
    },
    copyBtn: {
      flex: 1,
      height: rs.verticalScale(34),
      borderRadius: rs.scale(8),
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    copyBtnText: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Bold,
      letterSpacing: rs.scale(0.8),
    },
    pa: {
      position: 'absolute',
    },
    minPurchase: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Regular,
      paddingHorizontal: rs.scale(14),
      marginTop: rs.verticalScale(6),
    },
  });
