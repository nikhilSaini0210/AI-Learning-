import { Animated, Easing, StyleSheet, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import AppButton from './AppButton';
import { rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

const OuterButton: FC<Props> = ({
  label,
  onPress,
  loading = false,
  disabled = false,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const cardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.timing(cardAnim, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animated.start();

    return () => {
      animated.stop();
      cardAnim.setValue(0);
    };
  }, [cardAnim]);

  return (
    <Animated.View style={[styles.btnWrap, { opacity: cardAnim }]}>
      <LinearGradient
        colors={Colors.gradientBg}
        style={styles.fadeTop}
        pointerEvents="none"
      />
      <View style={styles.inner}>
        <AppButton
          label={label}
          onPress={onPress}
          loading={loading}
          disabled={disabled || loading}
        />
      </View>
    </Animated.View>
  );
};

export default OuterButton;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    btnWrap: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
    },
    fadeTop: {
      height: rs.verticalScale(28),
    },
    inner: {
      backgroundColor: Colors.bgDeep,
      paddingHorizontal: rs.wp(2),
      paddingBottom: rs.verticalScale(28),
      paddingTop: rs.verticalScale(4),
    },
  });
