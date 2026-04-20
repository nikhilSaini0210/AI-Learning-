import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useEffect, useRef } from 'react';
import { Colors, Fonts } from '../../constants';
import { rs } from '../../utils';
import { CheckIcon, StarIcon, StarOutlineIcon } from '../../assets/icons';

interface ExamOption {
  examId: string;
  title: string;
}

const ExamChip: FC<{
  exam: ExamOption;
  selected: boolean;
  isActive: boolean;
  onPress: () => void;
  onSetActive: () => void;
  delay: number;
}> = ({ exam, selected, isActive, onPress, onSetActive, delay }) => {
  const enterAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const selAnim = useRef(new Animated.Value(selected ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(enterAnim, {
      toValue: 1,
      friction: 7,
      tension: 80,
      delay,
      useNativeDriver: true,
    }).start();
  }, [enterAnim, delay]);

  useEffect(() => {
    Animated.spring(selAnim, {
      toValue: selected ? 1 : 0,
      friction: 7,
      tension: 120,
      useNativeDriver: false,
    }).start();
  }, [selected, selAnim]);

  const onIn = () =>
    Animated.spring(pressScale, {
      toValue: 0.93,
      friction: 8,
      tension: 200,
      useNativeDriver: true,
    }).start();
  const onOut = () =>
    Animated.spring(pressScale, {
      toValue: 1,
      friction: 6,
      tension: 150,
      useNativeDriver: true,
    }).start();

  const borderColor = selAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.tabBorder, Colors.gold],
  });
  const bgColor = selAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(17,30,48,1)', 'rgba(25,42,75,1)'],
  });

  return (
    <Animated.View
      style={{
        opacity: enterAnim,
        transform: [
          {
            scale: Animated.multiply(
              pressScale,
              enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.7, 1],
              }),
            ),
          },
        ],
      }}
    >
      <Animated.View
        style={[styles.chip, { borderColor, backgroundColor: bgColor }]}
      >
        <TouchableWithoutFeedback
          onPress={onPress}
          onPressIn={onIn}
          onPressOut={onOut}
        >
          <View style={styles.chipInner}>
            <Text style={[styles.chipText, selected && { color: Colors.gold }]}>
              {exam.title}
            </Text>
            {selected && <CheckIcon c={Colors.gold} s={rs.font(15)} />}
          </View>
        </TouchableWithoutFeedback>

        {selected && (
          <TouchableOpacity
            onPress={onSetActive}
            activeOpacity={0.7}
            style={[styles.activeBtn, isActive && styles.activeBtnOn]}
          >
            {isActive ? (
              <StarOutlineIcon c={Colors.bgDeep} s={rs.font(11)} />
            ) : (
              <StarIcon c={Colors.gold} s={rs.font(11)} />
            )}
            <Text
              style={[
                styles.activeBtnText,
                isActive && { color: Colors.bgDeep },
              ]}
            >
              {isActive ? 'Active' : 'Set Active'}
            </Text>
          </TouchableOpacity>
        )}
      </Animated.View>
    </Animated.View>
  );
};

export default ExamChip;

const styles = StyleSheet.create({
  chip: {
    borderRadius: rs.moderateScale(12),
    borderWidth: 1.5,
    overflow: 'hidden',
    marginBottom: rs.verticalScale(8),
  },
  chipInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: rs.verticalScale(11),
    paddingHorizontal: rs.scale(14),
  },
  chipText: {
    fontSize: rs.font(13.5),
    fontFamily: Fonts.Medium,
    color: Colors.textSecondary,
  },
  checkmark: {
    fontSize: rs.font(13),
    color: Colors.gold,
    fontFamily: Fonts.Bold,
  },
  activeBtn: {
    flexDirection: 'row',
    gap: rs.scale(4),
    borderTopWidth: 1,
    borderTopColor: Colors.tabBorder,
    paddingVertical: rs.verticalScale(7),
    paddingHorizontal: rs.scale(14),
    backgroundColor: 'rgba(201,168,76,0.05)',
  },
  activeBtnOn: {
    backgroundColor: Colors.gold,
  },
  activeBtnText: {
    fontSize: rs.font(11),
    fontFamily: Fonts.SemiBold,
    color: Colors.gold,
    letterSpacing: rs.scale(0.4),
  },
});
