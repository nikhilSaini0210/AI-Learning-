import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {
  FC,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'revealed';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: ButtonVariant;
  icon?: ReactNode;
}

const AppButton: FC<AppButtonProps> = ({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  icon,
}) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);

  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const isDisabled = disabled || loading;

  useEffect(() => {
    return () => {
      animRef.current?.stop();
    };
  }, []);

  const runAnim = useCallback(
    (toScale: number, toOpacity: number, opacityDuration: number) => {
      animRef.current?.stop();
      animRef.current = Animated.parallel([
        Animated.spring(scale, {
          toValue: toScale,
          friction: toScale < 1 ? 8 : 6,
          tension: toScale < 1 ? 200 : 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: toOpacity,
          duration: opacityDuration,
          useNativeDriver: true,
        }),
      ]);
      animRef.current.start();
    },
    [scale, opacity],
  );

  const pressIn = useCallback(() => {
    if (isDisabled) return;
    runAnim(0.965, 0.82, 80);
  }, [isDisabled, runAnim]);

  const pressOut = useCallback(() => {
    runAnim(1, 1, 120);
  }, [runAnim]);

  const gradientColors = useMemo(() => {
    if (isDisabled) return Colors.btnDisabledGeadient;
    if (variant === 'revealed') return Colors.revealed;
    return Colors.buttonGradient;
  }, [isDisabled, variant, Colors]);

  const labelStyle = useMemo(
    () => [
      s.label,
      variant === 'secondary' && s.labelSecondary,
      (variant === 'ghost' || variant === 'revealed') && s.labelGhost,
    ],
    [s, variant],
  );

  const indicatorColor = useMemo(
    () => (variant === 'primary' ? Colors.bgDeep : Colors.gold),
    [variant, Colors.bgDeep, Colors.gold],
  );

  const inner = useMemo(() => {
    if (loading) {
      return <ActivityIndicator size="small" color={indicatorColor} />;
    }
    return (
      <View style={s.row}>
        {icon ?? null}
        <Text style={labelStyle}>{label}</Text>
      </View>
    );
  }, [loading, indicatorColor, icon, label, labelStyle, s.row]);

  const content = useMemo(() => {
    if (variant === 'primary' || variant === 'revealed') {
      return (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={s.fill}
        >
          {inner}
        </LinearGradient>
      );
    }
    if (variant === 'secondary') {
      return <View style={s.outlineFill}>{inner}</View>;
    }
    return <View style={s.ghostFill}>{inner}</View>;
  }, [variant, gradientColors, inner, s]);

  return (
    <TouchableWithoutFeedback
      onPress={isDisabled ? undefined : onPress}
      onPressIn={pressIn}
      onPressOut={pressOut}
      accessible
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      accessibilityLabel={label}
    >
      <Animated.View
        style={[
          s.base,
          isDisabled && s.disabledOuter,
          { transform: [{ scale }], opacity },
        ]}
      >
        {content}
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

export default AppButton;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    base: {
      height: rs.verticalScale(54),
      borderRadius: rs.moderateScale(14),
      overflow: 'hidden',
      width: '100%',
    },
    fill: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    outlineFill: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: Colors.gold,
      borderRadius: rs.moderateScale(14),
      backgroundColor: 'transparent',
    },
    ghostFill: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.scale(8),
    },
    label: {
      fontSize: rs.font(15),
      fontFamily: Fonts.SemiBold,
      color: Colors.bgDeep,
      letterSpacing: rs.scale(0.4),
    },
    labelSecondary: { color: Colors.gold },
    labelGhost: { color: Colors.textSecondary },
    disabledOuter: { opacity: 0.48 },
  });
