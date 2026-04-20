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
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';
import { BulbIcon, FlashCardIcon, TagIcon } from '../../assets/icons';

interface Props {
  text: string;
  keywords: string[];
  visible: boolean;
  onShowFlashCards: () => void;
  accentColor: string;
}

const ExplanationPanel: FC<Props> = ({
  text,
  keywords,
  visible,
  onShowFlashCards,
  accentColor,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const heightAnim = useRef(new Animated.Value(0)).current;
  const opacAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      const animated = Animated.parallel([
        Animated.timing(heightAnim, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(opacAnim, {
          toValue: 1,
          duration: 300,
          delay: 80,
          useNativeDriver: false,
        }),
      ]);
      animated.start();

      return () => animated.stop();
    }
  }, [visible, heightAnim, opacAnim]);

  const maxHeight = heightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, rs.screenHeight],
  });

  if (!visible) return null;

  return (
    <Animated.View style={[styles.wrap, { maxHeight, opacity: opacAnim }]}>
      <LinearGradient
        colors={['transparent', accentColor + '18', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.divider}
      />
      <View style={styles.inner}>
        <View style={styles.sectionRow}>
          <BulbIcon s={rs.font(15)} c={Colors.goldLight} />
          <Text style={styles.sectionLabel}>Explanation</Text>
        </View>
        <Text style={styles.explanationText}>{text}</Text>

        {keywords.length > 0 && (
          <View style={styles.keywordsWrap}>
            <View style={styles.sectionRow}>
              <TagIcon s={rs.font(12)} c={Colors.goldLight} />
              <Text style={styles.sectionLabel}>Keywords</Text>
            </View>
            <View style={styles.keywordRow}>
              {keywords.map((kw, i) => (
                <View key={i} style={styles.keyword}>
                  <Text style={styles.keywordText}>{kw}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <TouchableOpacity
          onPress={onShowFlashCards}
          style={styles.flashBtn}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={Colors.gradientBlueFade}
            style={styles.flashBtnGrad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <FlashCardIcon s={rs.font(18)} c={Colors.flashCard} />
            <Text style={styles.flashBtnText}>View related Flash Cards</Text>
            <Text style={styles.flashBtnArrow}>→</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default ExplanationPanel;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      overflow: 'hidden',
      paddingHorizontal: rs.wp(5),
    },
    divider: {
      height: rs.verticalScale(1.5),
      marginVertical: rs.verticalScale(14),
    },
    inner: { paddingBottom: rs.verticalScale(4) },
    sectionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(6),
      marginBottom: rs.verticalScale(8),
    },
    sectionLabel: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      color: Colors.textMuted,
      letterSpacing: rs.scale(0.3),
    },
    explanationText: {
      fontSize: rs.font(13.5),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      lineHeight: rs.font(22),
      marginBottom: rs.verticalScale(14),
    },
    keywordsWrap: { marginBottom: rs.verticalScale(14) },
    keywordRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: rs.scale(6),
      marginTop: rs.verticalScale(6),
    },
    keyword: {
      backgroundColor: Colors.mockBorder,
      borderRadius: rs.scale(8),
      borderWidth: 1,
      borderColor: Colors.mock + '33',
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(3),
    },
    keywordText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.mockLight,
    },
    flashBtn: {
      borderRadius: rs.moderateScale(12),
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: Colors.flashCardBorder,
    },
    flashBtnGrad: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(10),
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(12),
    },
    flashBtnText: {
      flex: 1,
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.flashCard,
    },
    flashBtnArrow: {
      fontSize: rs.font(16),
      color: Colors.flashCard,
    },
  });
