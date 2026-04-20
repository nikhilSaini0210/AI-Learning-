import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, ReactNode, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';
import { AppColors, Fonts } from '../../constants';

interface Props {
  icon: ReactNode;
  label: string;
  value: string;
  delay: number;
  isLast: boolean;
}

const FeatureRow: FC<Props> = ({ icon, label, value, delay, isLast }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors, isLast), [Colors, isLast]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    const animated = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        delay,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]);
    animated.start();
    return () => animated.stop();
  }, [delay, fadeAnim, slideAnim]);

  return (
    <Animated.View
      style={[
        styles.featureRow,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={styles.featureIconWrap}>{icon}</View>
      <Text style={styles.featureLabel}>{label}</Text>
      <View style={styles.featureBadge}>
        <Text style={styles.featureBadgeText}>{value}</Text>
      </View>
    </Animated.View>
  );
};

export default FeatureRow;

const getStyles = (Colors: AppColors, isLast: boolean) =>
  StyleSheet.create({
    featureRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: rs.verticalScale(8),
      borderBottomWidth: isLast ? 0 : 1,
      borderBottomColor: Colors.borderDarkBlue,
    },
    featureIconWrap: {
      width: rs.wp(8),
      height: rs.wp(8),
      borderRadius: rs.wp(4),
      backgroundColor: Colors.iconPrimaryBlueSoft,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: rs.wp(3),
    },
    featureLabel: {
      flex: 1,
      color: Colors.textSecondary,
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      letterSpacing: 0.3,
    },
    featureBadge: {
      backgroundColor: Colors.iconPrimaryBlueSoft,
      borderRadius: 10,
      paddingHorizontal: rs.wp(3),
      paddingVertical: rs.verticalScale(3),
    },
    featureBadgeText: {
      color: Colors.textSecondary,
      fontFamily: Fonts.SemiBold,
      fontSize: rs.font(12),
    },
  });
