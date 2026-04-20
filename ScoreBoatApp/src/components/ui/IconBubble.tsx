import { Animated, StyleSheet, Text } from 'react-native';
import React, { FC, ReactNode, useMemo } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { AppColors } from '../../constants';
import { useTheme } from '../../hooks';

interface Props {
  icon: string | ReactNode;
  enterAnim: Animated.Value;
}

const IconBubble: FC<Props> = ({ icon, enterAnim }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [
            {
              scale: enterAnim.interpolate({
                inputRange: [0, 0.6, 0.8, 1],
                outputRange: [0, 1.2, 0.95, 1],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient colors={Colors.goldGradientFade} style={styles.gradient}>
        {typeof icon === 'string' ? (
          <Text style={styles.emoji}>{icon}</Text>
        ) : (
          icon
        )}
      </LinearGradient>
    </Animated.View>
  );
};

export default IconBubble;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: { alignSelf: 'center', marginBottom: rs.verticalScale(14) },
    gradient: {
      width: rs.scale(62),
      height: rs.scale(62),
      borderRadius: rs.scale(20),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: Colors.gold,
      shadowOpacity: 0.25,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
    },
    emoji: { fontSize: rs.font(28) },
  });
