import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { Subject } from '../../api';
import { usePressScale, useTheme } from '../../hooks';
import { Fonts } from '../../constants';
import { rs } from '../../utils';
import { CheckIcon } from '../../assets/icons';

interface Props {
  subject: Subject;
  index: number;
  selected: boolean;
  accentColor: string;
  onPress: () => void;
}

const SUBJECT_EMOJIS: Record<string, string> = {
  physics: '⚛️',
  chemistry: '🧪',
  mathematics: '📐',
  math: '📐',
  maths: '📐',
  biology: '🔬',
  english: '📝',
  history: '📜',
  geography: '🌍',
  economics: '📊',
  polity: '🏛️',
  science: '🔭',
};

const getSubjectEmoji = (title: string): string => {
  const key = Object.keys(SUBJECT_EMOJIS).find(k =>
    title.toLowerCase().includes(k),
  );
  return key ? SUBJECT_EMOJIS[key] : '📚';
};

const SubjectCard: FC<Props> = ({
  subject,
  index,
  selected,
  accentColor,
  onPress,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const enterAnim = useRef(new Animated.Value(0)).current;
  const { onIn, onOut, pressScale } = usePressScale();
  const selAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.timing(enterAnim, {
      toValue: 1,
      duration: 320,
      delay: Math.min(index * 55, 380),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animated.start();

    return () => animated.stop();
  }, [enterAnim, index]);

  useEffect(() => {
    const animated = Animated.timing(selAnim, {
      toValue: selected ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    });

    animated.start();

    return () => animated.stop();
  }, [selected, selAnim]);

  const borderColor = selAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.tabBorder, accentColor],
  });
  const bgColor = selAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.bgDarkBlue, accentColor + '12'],
  });

  const emoji = getSubjectEmoji(subject.title);

  return (
    <Animated.View
      style={{
        opacity: enterAnim,
        transform: [
          {
            translateY: enterAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [rs.verticalScale(18), 0],
            }),
          },
        ],
      }}
    >
      <Animated.View
        style={[styles.outer, { borderColor, backgroundColor: bgColor }]}
      >
        <Animated.View style={{ transform: [{ scale: pressScale }] }}>
          <TouchableOpacity
            onPress={onPress}
            onPressIn={onIn}
            onPressOut={onOut}
            style={styles.inner}
            activeOpacity={0.85}
          >
            <View
              style={[
                styles.emojiWrap,
                {
                  backgroundColor: accentColor + '18',
                  borderColor: accentColor + '30',
                },
              ]}
            >
              <Text style={styles.emoji}>{emoji}</Text>
            </View>

            <View style={styles.textWrap}>
              <Text style={[styles.title, selected && { color: accentColor }]}>
                {subject.title}
              </Text>
            </View>

            <View
              style={[
                styles.check,
                selected
                  ? { backgroundColor: accentColor, borderColor: accentColor }
                  : styles.unChecked,
              ]}
            >
              {selected && <CheckIcon s={rs.font(12)} c={Colors.bgDeep} />}
            </View>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
};

export default SubjectCard;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    outer: {
      borderRadius: rs.moderateScale(16),
      borderWidth: 1.5,
      marginBottom: rs.verticalScale(10),
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.1,
      shadowRadius: rs.scale(6),
      shadowOffset: { width: 0, height: rs.verticalScale(2) },
    },
    inner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(14),
      paddingHorizontal: rs.scale(16),
      paddingVertical: rs.verticalScale(14),
    },
    emojiWrap: {
      width: rs.scale(46),
      height: rs.scale(46),
      borderRadius: rs.scale(14),
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    emoji: { fontSize: rs.font(22) },
    textWrap: { flex: 1 },
    title: {
      fontSize: rs.font(15),
      fontFamily: Fonts.SemiBold,
      color: Colors.textPrimary,
    },
    check: {
      width: rs.scale(24),
      height: rs.scale(24),
      borderRadius: rs.scale(12),
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    unChecked: {
      backgroundColor: 'transparent',
      borderColor: Colors.tabBorder,
    },
  });
