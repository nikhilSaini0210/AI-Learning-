import {
  Animated,
  Easing,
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
import { useSettingsStore } from '../../store';
import { getSlides, ILLUSTRATIONS } from './constants';
import { rs } from '../../utils';
import { useBackPress, usePressScale, useTheme } from '../../hooks';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import DotRow from './DotRow';
import { SimpleLayout } from '../../components/layout';
import { ArrowLeftThin, ArrowRightThin } from '../../assets/icons';
import { universalStyles } from '../../styles';

const OnboardingScreen: FC = () => {
  const setOnboardingDone = useSettingsStore(s => s.setOnboardingDone);
  const isHydrated = useSettingsStore(s => s.isHydrated);
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);

  const [activeIdx, setActiveIdx] = useState(0);
  const isSwiping = useRef(false);

  const illustScale = useRef(new Animated.Value(0.7)).current;
  const illustY = useRef(new Animated.Value(30)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY = useRef(new Animated.Value(24)).current;
  const { onIn, onOut, pressScale } = usePressScale();

  const SLIDES = useMemo(() => getSlides(Colors), [Colors]);

  const slide = useMemo(() => SLIDES[activeIdx], [SLIDES, activeIdx]);
  const Illust = useMemo(() => ILLUSTRATIONS[activeIdx], [activeIdx]);

  const resetAnimation = useCallback(() => {
    illustScale.setValue(0.7);
    illustY.setValue(30);
    textOpacity.setValue(0);
    textY.setValue(24);
  }, [illustScale, illustY, textOpacity, textY]);

  const animateIn = useCallback(() => {
    resetAnimation();

    Animated.parallel([
      Animated.spring(illustScale, {
        toValue: 1,
        friction: 6,
        tension: 70,
        useNativeDriver: true,
      }),
      Animated.spring(illustY, {
        toValue: 0,
        friction: 6,
        tension: 70,
        useNativeDriver: true,
      }),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 380,
        delay: 120,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(textY, {
        toValue: 0,
        friction: 6,
        tension: 80,
        delay: 120,
        useNativeDriver: true,
      }),
    ]).start(() => {
      isSwiping.current = false;
    });
  }, [illustScale, illustY, resetAnimation, textOpacity, textY]);

  useEffect(() => {
    animateIn();
  }, [activeIdx, animateIn]);

  const animateOut = useCallback(
    (dir: 1 | -1, onDone: () => void) => {
      Animated.parallel([
        Animated.timing(illustScale, {
          toValue: 0.85,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(illustY, {
          toValue: dir * -20,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(textOpacity, {
          toValue: 0,
          duration: 120,
          useNativeDriver: true,
        }),
      ]).start(onDone);
    },
    [illustScale, illustY, textOpacity],
  );

  const goToAuth = useCallback(() => {
    if (isHydrated) setOnboardingDone(true);
  }, [isHydrated, setOnboardingDone]);

  const handleNext = useCallback(() => {
    if (isSwiping.current) return;
    isSwiping.current = true;

    if (activeIdx === SLIDES.length - 1) {
      goToAuth();
      return;
    }

    animateOut(1, () => setActiveIdx(i => i + 1));
  }, [activeIdx, SLIDES.length, animateOut, goToAuth]);

  const handlePrev = useCallback(() => {
    if (isSwiping.current || activeIdx === 0) return;

    isSwiping.current = true;
    animateOut(-1, () => setActiveIdx(i => i - 1));
  }, [activeIdx, animateOut]);

  const handleSkip = goToAuth;

  const handleBackPress = useCallback(() => {
    if (activeIdx === 0) return true;

    handlePrev();
    return true;
  }, [activeIdx, handlePrev]);

  useBackPress({ handler: handleBackPress });

  const isLast = activeIdx === SLIDES.length - 1;

  const gradientColors = useMemo(
    () =>
      isLast
        ? [slide.accent, `${slide.accent}CC`]
        : [`${slide.accent}EE`, slide.accent],
    [isLast, slide.accent],
  );

  return (
    <SimpleLayout isScrollable={false}>
      {!isLast && (
        <TouchableOpacity
          onPress={handleSkip}
          style={s.skipBtn}
          activeOpacity={0.7}
        >
          <Text style={s.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      <View style={s.illustWrap}>
        <Animated.View
          style={{
            transform: [{ scale: illustScale }, { translateY: illustY }],
          }}
        >
          <Illust color={slide.accent} />
        </Animated.View>
      </View>

      <Animated.View
        style={[
          s.textWrap,
          { opacity: textOpacity, transform: [{ translateY: textY }] },
        ]}
      >
        <View
          style={[
            s.tag,
            {
              borderColor: slide.accent + '55',
              backgroundColor: slide.accentDim,
            },
          ]}
        >
          <Text style={[s.tagText, { color: slide.accent }]}>{slide.tag}</Text>
        </View>

        <Text style={s.headline}>{slide.headline}</Text>

        <Text style={s.body}>{slide.body}</Text>
      </Animated.View>

      <View style={s.controls}>
        <DotRow
          total={SLIDES.length}
          active={activeIdx}
          accent={slide.accent}
        />

        <View style={s.navRow}>
          <TouchableOpacity
            onPress={handlePrev}
            style={[
              s.backBtn,
              universalStyles.iconTextCon,
              activeIdx === 0 && s.hidden,
            ]}
            activeOpacity={0.7}
            disabled={activeIdx === 0}
          >
            <ArrowLeftThin
              c={slide.accent}
              s={rs.font(14)}
              styles={{ marginBottom: rs.verticalScale(2) }}
            />
            <Text style={[s.backText, { color: slide.accent }]}>Back</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleNext}
            onPressIn={onIn}
            onPressOut={onOut}
            activeOpacity={1}
          >
            <Animated.View style={{ transform: [{ scale: pressScale }] }}>
              <LinearGradient
                colors={gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  s.ctaBtn,
                  {
                    shadowColor: slide.accent,
                  },
                ]}
              >
                {isLast ? (
                  <Text style={s.ctaText}>Get Started</Text>
                ) : (
                  <View style={universalStyles.iconTextCon}>
                    <Text style={s.ctaText}>Next</Text>
                    <ArrowRightThin
                      c={Colors.white}
                      s={rs.font(15)}
                      styles={{ marginBottom: rs.verticalScale(2) }}
                    />
                  </View>
                )}
              </LinearGradient>
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>
    </SimpleLayout>
  );
};

export default OnboardingScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    skipBtn: {
      position: 'absolute',
      top: rs.verticalScale(52),
      right: rs.wp(6),
      zIndex: 10,
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(7),
      borderRadius: rs.scale(20),
      backgroundColor: Colors.aiBadgeBg,
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
    },

    skipText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
    },

    illustWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: rs.verticalScale(60),
    },

    textWrap: {
      paddingHorizontal: rs.wp(7),
      paddingBottom: rs.verticalScale(8),
      alignItems: 'center',
    },

    tag: {
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(4),
      borderRadius: rs.scale(6),
      borderWidth: 1,
      marginBottom: rs.verticalScale(14),
    },
    tagText: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Bold,
      letterSpacing: rs.scale(1.8),
    },

    headline: {
      fontSize: rs.font(28),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      textAlign: 'center',
      lineHeight: rs.font(36),
      marginBottom: rs.verticalScale(12),
    },
    body: {
      fontSize: rs.font(14.5),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      textAlign: 'center',
      lineHeight: rs.font(22),
    },

    controls: {
      paddingHorizontal: rs.wp(6),
      paddingTop: rs.verticalScale(20),
      paddingBottom: rs.verticalScale(40),
      gap: rs.verticalScale(22),
    },

    navRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },

    backBtn: {
      paddingVertical: rs.verticalScale(10),
      paddingHorizontal: rs.scale(4),
    },

    backText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.SemiBold,
    },

    hidden: { opacity: 0 },

    ctaBtn: {
      height: rs.verticalScale(52),
      paddingHorizontal: rs.scale(32),
      borderRadius: rs.moderateScale(14),
      alignItems: 'center',
      justifyContent: 'center',
      shadowOpacity: 0.45,
      shadowRadius: rs.scale(14),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 6,
    },

    ctaText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.white,
      letterSpacing: rs.scale(0.2),
    },
  });
