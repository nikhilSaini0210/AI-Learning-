import {
  Animated,
  Easing,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { FeedbackModalProps, resolveConfig } from './constants';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import ActionButton from './ActionButton';
import { useTheme } from '../../hooks';

const FeedbackModal: FC<FeedbackModalProps> = ({
  visible,
  type,
  reason,
  icon: iconProp,
  heading: headProp,
  subheading: subProp,
  actionLabel: actProp,
  onAction,
  secondaryLabel,
  onSecondary,
  onClose,
  dismissable = true,
}) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);
  const cfg = resolveConfig(
    type,
    Colors,
    reason,
    iconProp,
    headProp,
    subProp,
    actProp,
  );

  const backdropAnim = useRef(new Animated.Value(0)).current;
  const sheetAnim = useRef(new Animated.Value(rs.screenHeight)).current;
  const iconSpring = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;
  const btnAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      iconSpring.setValue(0);
      contentAnim.setValue(0);
      btnAnim.setValue(0);

      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
      Animated.spring(sheetAnim, {
        toValue: 0,
        friction: 9,
        tension: 65,
        useNativeDriver: false,
      }).start();

      Animated.stagger(80, [
        Animated.spring(iconSpring, {
          toValue: 1,
          friction: 5,
          tension: 80,
          delay: 120,
          useNativeDriver: true,
        }),
        Animated.timing(contentAnim, {
          toValue: 1,
          duration: 280,
          delay: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(btnAnim, {
          toValue: 1,
          duration: 260,
          delay: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start();
      Animated.timing(sheetAnim, {
        toValue: rs.screenHeight,
        duration: 260,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleBackdropPress = () => {
    if (dismissable) onClose();
  };

  const iconScale = iconSpring.interpolate({
    inputRange: [0, 0.6, 0.8, 1],
    outputRange: [0, 1.2, 0.92, 1],
  });

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={s.root} pointerEvents="box-none">
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <Animated.View style={[s.backdrop, { opacity: backdropAnim }]} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[s.sheet, { transform: [{ translateY: sheetAnim }] }]}
        >
          <LinearGradient
            colors={cfg.gradient}
            style={s.sheetGrad}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            pointerEvents="none"
          />

          <LinearGradient
            colors={['transparent', cfg.accent, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={s.hairline}
          />

          <View style={s.handle} />

          <View style={s.iconSection}>
            <Animated.View
              style={[
                s.iconBubble,
                {
                  backgroundColor: cfg.accentBg,
                  borderColor: cfg.accent + '50',
                  transform: [{ scale: iconScale }],
                  shadowColor: cfg.accent,
                },
              ]}
            >
              <LinearGradient
                colors={[cfg.accentBg, 'transparent']}
                style={s.iconBubbleGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {cfg.icon}
              </LinearGradient>
            </Animated.View>
          </View>

          <Animated.View
            style={[
              s.content,
              {
                opacity: contentAnim,
                transform: [
                  {
                    translateY: contentAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [rs.verticalScale(12), 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={s.heading}>{cfg.heading}</Text>
            <Text style={s.subheading}>{cfg.subheading}</Text>
          </Animated.View>

          <Animated.View
            style={[
              s.buttons,
              {
                opacity: btnAnim,
                transform: [
                  {
                    translateY: btnAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [rs.verticalScale(16), 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <ActionButton
              label={cfg.actionLabel}
              accent={cfg.accent}
              onPress={() => {
                onAction?.();
                onClose();
              }}
            />

            {secondaryLabel && (
              <TouchableOpacity
                onPress={() => {
                  onSecondary?.();
                  onClose();
                }}
                style={s.secondaryBtn}
                activeOpacity={0.7}
              >
                <Text style={s.secondaryText}>{secondaryLabel}</Text>
              </TouchableOpacity>
            )}
          </Animated.View>

          <View style={{ height: rs.verticalScale(20) }} />
        </Animated.View>
      </View>
    </Modal>
  );
};

export default FeedbackModal;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    root: {
      ...StyleSheet.absoluteFill,
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: Colors.backDropBg,
    },
    sheet: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: Colors.bgCard,
      borderTopLeftRadius: rs.moderateScale(28),
      borderTopRightRadius: rs.moderateScale(28),
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.45,
      shadowRadius: rs.scale(28),
      shadowOffset: { width: 0, height: -rs.verticalScale(8) },
      elevation: 28,
      paddingHorizontal: rs.wp(6),
    },
    sheetGrad: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: rs.verticalScale(180),
      pointerEvents: 'none',
    },
    hairline: { height: rs.verticalScale(1.5) },
    handle: {
      alignSelf: 'center',
      width: rs.scale(42),
      height: rs.verticalScale(4),
      borderRadius: rs.scale(2),
      backgroundColor: Colors.tabBorder,
      marginTop: rs.verticalScale(10),
      marginBottom: rs.verticalScale(28),
    },

    iconSection: {
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: rs.verticalScale(24),
      height: rs.scale(110),
    },
    iconBubble: {
      width: rs.scale(78),
      height: rs.scale(78),
      borderRadius: rs.scale(24),
      borderWidth: 1.5,
      overflow: 'hidden',
      shadowOpacity: 0.4,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
    },
    iconBubbleGrad: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },

    content: {
      alignItems: 'center',
      marginBottom: rs.verticalScale(26),
      gap: rs.verticalScale(8),
    },
    heading: {
      fontSize: rs.font(20),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      textAlign: 'center',
      letterSpacing: rs.scale(0.1),
    },
    subheading: {
      fontSize: rs.font(13.5),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      textAlign: 'center',
      lineHeight: rs.font(21),
    },

    buttons: {
      gap: rs.verticalScale(10),
    },
    secondaryBtn: {
      alignItems: 'center',
      paddingVertical: rs.verticalScale(12),
    },
    secondaryText: {
      fontSize: rs.font(13.5),
      fontFamily: Fonts.SemiBold,
      color: Colors.textMuted,
    },
  });
