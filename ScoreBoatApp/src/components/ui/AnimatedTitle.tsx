import { Animated, Easing, StyleSheet, Text, ViewStyle } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  title: string;
  subTitle?: string;
  style?: ViewStyle | ViewStyle[];
}

const AnimatedTitle: FC<Props> = ({ title, subTitle, style }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const titleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animated = Animated.timing(titleAnim, {
      toValue: 1,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animated.start();

    return () => animated.stop();
  }, [titleAnim]);

  return (
    <Animated.View style={[styles.titleWrap, style, { opacity: titleAnim }]}>
      <Text style={styles.title}>{title}</Text>
      {subTitle && <Text style={styles.subtitle}>{subTitle}</Text>}
    </Animated.View>
  );
};

export default AnimatedTitle;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    titleWrap: {
      paddingHorizontal: rs.wp(5),
      marginBottom: rs.verticalScale(18),
    },
    title: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(4),
    },
    subtitle: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
  });
