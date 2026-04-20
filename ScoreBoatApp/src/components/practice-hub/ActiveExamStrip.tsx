import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import { universalStyles } from '../../styles';
import { DiamondIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  examTitle: string;
}

const ActiveExamStrip: FC<Props> = ({ examTitle }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const stripAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.timing(stripAnim, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animated.start();

    return () => animated.stop();
  }, [stripAnim]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        universalStyles.paddingHorizontal,
        {
          opacity: stripAnim,
          transform: [
            {
              translateY: stripAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(10), 0],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={Colors.gradientExam}
        style={styles.grad}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <DiamondIcon s={rs.font(8)} />
        <Text style={styles.label}>Active Exam</Text>
        <View style={styles.pill}>
          <Text style={styles.pillText}>{examTitle}</Text>
        </View>
        <Text style={styles.sub}>Questions tailored to your exam</Text>
      </LinearGradient>
    </Animated.View>
  );
};

export default ActiveExamStrip;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    wrap: {
      marginBottom: rs.verticalScale(35),
    },
    grad: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
      borderRadius: rs.moderateScale(14),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      paddingHorizontal: rs.scale(14),
      paddingVertical: rs.verticalScale(10),
      flexWrap: 'wrap',
    },
    label: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    pill: {
      backgroundColor: Colors.bgGold,
      borderRadius: rs.scale(8),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(2),
    },
    pillText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
    sub: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
  });
