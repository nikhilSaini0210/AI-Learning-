import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { Fonts } from '../../constants';
import { rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import { usePressScale, useTheme } from '../../hooks';
import { ArrowRightThin } from '../../assets/icons';

interface Props {
  label: string;
  accent: string;
  disabled: boolean;
  onPress: () => void;
  visible: boolean;
}

const ContinueButton: FC<Props> = ({
  label,
  accent,
  disabled,
  onPress,
  visible,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const slideAnim = useRef(new Animated.Value(rs.verticalScale(80))).current;
  const { onIn, onOut, pressScale } = usePressScale();

  useEffect(() => {
    const animated = Animated.spring(slideAnim, {
      toValue: visible ? 0 : rs.verticalScale(80),
      friction: 9,
      tension: 70,
      useNativeDriver: false,
    });

    animated.start();

    return () => animated.stop();
  }, [visible, slideAnim]);

  const getButtonShadowStyle = (d: boolean, a: string) => ({
    shadowColor: a,
    shadowOpacity: d ? 0 : 0.45,
    shadowRadius: rs.scale(16),
    shadowOffset: { width: 0, height: rs.verticalScale(4) },
    elevation: d ? 0 : 8,
  });

  return (
    <Animated.View
      style={[styles.wrap, { transform: [{ translateY: slideAnim }] }]}
    >
      <LinearGradient
        colors={Colors.gradientBg}
        style={styles.fade}
        pointerEvents="none"
      />
      <View style={styles.inner}>
        <TouchableOpacity
          onPress={disabled ? undefined : onPress}
          onPressIn={() => !disabled && onIn()}
          onPressOut={onOut}
          activeOpacity={1}
        >
          <Animated.View style={{ transform: [{ scale: pressScale }] }}>
            <LinearGradient
              colors={
                disabled ? Colors.gradientDisabled : [accent, accent + 'CC']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.btn, getButtonShadowStyle(disabled, accent)]}
            >
              <Text
                style={[styles.label, disabled && { color: Colors.textMuted }]}
              >
                {label}
              </Text>
              <ArrowRightThin
                c={disabled ? Colors.textMuted : Colors.bgDeep}
                s={rs.font(16)}
              />
            </LinearGradient>
          </Animated.View>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default ContinueButton;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    wrap: { position: 'absolute', bottom: 0, left: 0, right: 0 },
    fade: { height: rs.verticalScale(28) },
    inner: {
      backgroundColor: Colors.bgDeep,
      paddingHorizontal: rs.wp(2),
      paddingBottom: rs.verticalScale(28),
      paddingTop: rs.verticalScale(4),
    },
    btn: {
      height: rs.verticalScale(56),
      borderRadius: rs.moderateScale(16),
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.scale(5),
    },
    label: {
      fontSize: rs.font(16),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
      letterSpacing: rs.scale(0.3),
    },
  });
