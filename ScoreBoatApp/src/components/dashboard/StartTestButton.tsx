import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { useAuth, usePressScale, useTheme } from '../../hooks';
import { ChevronRight, PlayIcon } from '../../assets/icons';
import { ENTER_TRANSLATE } from './contsants';

interface Props {
  enterAnim: Animated.Value;
  onPress: () => void;
}

const StartTestButton: FC<Props> = ({ enterAnim, onPress }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { user } = useAuth();
  const { onIn, onOut, pressScale } = usePressScale();

  const glowOpac = useRef(new Animated.Value(0.4)).current;
  const glowAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  const translateY = useMemo(
    () =>
      enterAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ENTER_TRANSLATE,
      }),
    [enterAnim],
  );

  useEffect(() => {
    glowAnimRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpac, {
          toValue: 0.8,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowOpac, {
          toValue: 0.4,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    glowAnimRef.current.start();

    return () => {
      glowAnimRef.current?.stop();
    };
  }, [glowOpac]);

  const examTitle = user?.exam?.title ?? '';

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [{ scale: pressScale }, { translateY }],
        },
      ]}
    >
      <Animated.View
        style={[styles.glow, { opacity: glowOpac }]}
        pointerEvents="none"
      />

      <TouchableOpacity
        onPress={onPress}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
        style={styles.btn}
      >
        <LinearGradient
          colors={Colors.ctaGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.grad}
        >
          <View style={styles.iconWrap}>
            <PlayIcon c={Colors.iconText} />
          </View>

          <View style={styles.textWrap}>
            <Text style={styles.label} numberOfLines={1}>
              Start Practice
            </Text>
            {!!examTitle && (
              <Text style={styles.sub} numberOfLines={1}>
                {`AI-generated · ${examTitle}`}
              </Text>
            )}
          </View>

          <ChevronRight styles={styles.arrow} c={Colors.iconText} />
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default StartTestButton;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: { marginBottom: rs.verticalScale(24), position: 'relative' },
    glow: {
      position: 'absolute',
      top: rs.verticalScale(4),
      left: 0,
      right: 0,
      bottom: -rs.verticalScale(4),
      borderRadius: rs.moderateScale(18),
      backgroundColor: Colors.gold,
      shadowColor: Colors.gold,
      shadowOpacity: 1,
      shadowRadius: rs.scale(20),
      shadowOffset: { width: 0, height: 0 },
      elevation: 12,
    },
    btn: { borderRadius: rs.moderateScale(18), overflow: 'hidden' },
    grad: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(14),
      paddingHorizontal: rs.scale(18),
      paddingVertical: rs.verticalScale(16),
    },
    iconWrap: {
      width: rs.scale(40),
      height: rs.scale(40),
      borderRadius: rs.scale(20),
      backgroundColor: Colors.bgIcon,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textWrap: { flex: 1 },
    label: {
      fontSize: rs.font(16),
      fontFamily: Fonts.Bold,
      color: Colors.iconText,
    },
    sub: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(1),
    },
    arrow: { marginLeft: 'auto' },
  });
