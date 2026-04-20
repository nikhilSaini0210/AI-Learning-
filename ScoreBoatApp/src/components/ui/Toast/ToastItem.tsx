import {
  Animated,
  PanResponder,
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
} from 'react';
import { Toast } from '../../../store';
import { AppColors, Fonts } from '../../../constants';
import { rs } from '../../../utils';
import {
  CheckCircleIcon,
  CloseCircleIcon,
  CloseIcon,
  InfoCircleIcon,
  WaringIcon,
} from '../../../assets/icons';
import { useTheme } from '../../../hooks';

const getTypeConfig = (colors: AppColors) => ({
  success: {
    strip: colors.success,
    icon: <CheckCircleIcon c={colors.success} s={rs.font(15)} />,
    label: 'Success',
    textColor: colors.success,
  },
  error: {
    strip: colors.error,
    icon: <CloseCircleIcon c={colors.error} s={rs.font(15)} />,
    label: 'Error',
    textColor: colors.error,
  },
  info: {
    strip: colors.info,
    icon: <InfoCircleIcon c={colors.info} s={rs.font(15)} />,
    label: 'Info',
    textColor: colors.info,
  },
  warning: {
    strip: colors.gold,
    icon: <WaringIcon c={colors.gold} s={rs.font(15)} />,
    label: 'Warning',
    textColor: colors.gold,
  },
});

interface ToastItemProps {
  toast: Toast;
  onDone: (id: string) => void;
  index: number;
}

const ToastItem: FC<ToastItemProps> = ({ toast, onDone, index }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const TYPE_CONFIG = getTypeConfig(Colors);
  const config = TYPE_CONFIG[toast.type];
  const ToastIcon = config.icon;
  const translateY = useRef(new Animated.Value(-rs.verticalScale(90))).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const pan = useRef(new Animated.Value(0)).current;
  const dismissed = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissed.current) return;
    dismissed.current = true;

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -rs.verticalScale(90),
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => onDone(toast.id));
  }, [translateY, opacity, onDone, toast.id]);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        friction: 8,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [translateY, opacity]);

  useEffect(() => {
    const timer = setTimeout(dismiss, toast.duration ?? 3000);
    return () => clearTimeout(timer);
  }, [dismiss, toast.duration]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy < -8,
      onPanResponderMove: (_, g) => {
        if (g.dy < 0) pan.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy < -40) {
          dismiss();
        } else {
          Animated.spring(pan, {
            toValue: 0,
            useNativeDriver: true,
            friction: 6,
          }).start();
        }
      },
    }),
  ).current;

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity,
          transform: [
            { translateY: Animated.add(translateY, pan) },
            {
              translateY: new Animated.Value(index * rs.verticalScale(6)),
            },
          ],
          zIndex: 100 - index,
        },
      ]}
      {...panResponder.panHandlers}
    >
      <View style={[styles.strip, { backgroundColor: config.strip }]} />

      <View style={[styles.iconWrap, { backgroundColor: `${config.strip}18` }]}>
        {ToastIcon}
      </View>

      <View style={styles.textWrap}>
        <Text style={[styles.typeLabel, { color: config.textColor }]}>
          {config.label}
        </Text>
        <Text style={styles.message} numberOfLines={3}>
          {toast.message}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.closeBtn}
        onPress={dismiss}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <CloseIcon c={Colors.textMuted} s={rs.font(11)} />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default ToastItem;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(14),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      marginBottom: rs.verticalScale(8),
      overflow: 'hidden',
      minHeight: rs.verticalScale(60),
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.45,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(6) },
      elevation: 12,
    },
    strip: {
      width: rs.scale(4),
      alignSelf: 'stretch',
    },
    iconWrap: {
      width: rs.scale(36),
      height: rs.scale(36),
      borderRadius: rs.scale(18),
      alignItems: 'center',
      justifyContent: 'center',
      marginHorizontal: rs.scale(10),
    },
    icon: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
    },
    textWrap: {
      flex: 1,
      paddingVertical: rs.verticalScale(10),
      paddingRight: rs.scale(6),
    },
    typeLabel: {
      fontSize: rs.font(11),
      fontFamily: Fonts.SemiBold,
      letterSpacing: rs.scale(0.5),
      marginBottom: rs.verticalScale(2),
      textTransform: 'uppercase',
    },
    message: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textPrimary,
      lineHeight: rs.font(18),
    },
    closeBtn: {
      paddingHorizontal: rs.scale(12),
      paddingVertical: rs.verticalScale(8),
      alignSelf: 'flex-start',
      marginTop: rs.verticalScale(4),
    },
  });
