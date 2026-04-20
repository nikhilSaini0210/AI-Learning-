import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, ReactNode, useEffect, useRef } from 'react';
import { rs } from '../../utils';
import { Colors, Fonts } from '../../constants';

interface Props {
  icon: ReactNode;
  text: string;
  index: number;
  accent: string;
  baseAnim: Animated.Value;
}

const InstructionRow: FC<Props> = ({ icon, text, index, accent, baseAnim }) => {
  const rowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.timing(rowAnim, {
      toValue: 1,
      duration: 280,
      delay: baseAnim ? index * 60 + 200 : 0,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animated.start();

    return () => animated.stop();
  }, [rowAnim, index, baseAnim]);

  return (
    <Animated.View
      style={[
        styles.row,
        {
          opacity: rowAnim,
          transform: [
            {
              translateX: rowAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-rs.scale(16), 0],
              }),
            },
          ],
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: accent + '18', borderColor: accent + '30' },
        ]}
      >
        {icon}
      </View>
      <Text style={styles.text}>{text}</Text>
    </Animated.View>
  );
};

export default InstructionRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: rs.scale(12),
    marginBottom: rs.verticalScale(12),
  },
  iconWrap: {
    width: rs.scale(32),
    height: rs.scale(32),
    borderRadius: rs.scale(10),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: rs.verticalScale(1),
  },
  text: {
    flex: 1,
    fontSize: rs.font(13.5),
    fontFamily: Fonts.Regular,
    color: Colors.textSecondary,
    lineHeight: rs.font(21),
  },
});
