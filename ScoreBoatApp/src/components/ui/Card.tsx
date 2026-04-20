import { Animated, StyleSheet } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

const Card: FC<{
  children: React.ReactNode;
  enterAnim: Animated.Value;
  style?: object;
}> = ({ children, enterAnim, style }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  return (
    <Animated.View
      style={[
        styles.card,
        style,
        {
          opacity: enterAnim,
          transform: [
            {
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(24), 0],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={Colors.gradientGoldHighlight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.hairline}
      />
      {children}
    </Animated.View>
  );
};

export default Card;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(20),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      marginBottom: rs.verticalScale(20),
      paddingHorizontal: rs.scale(18),
      paddingBottom: rs.verticalScale(20),
      shadowColor: Colors.gold,
      shadowOpacity: 0.06,
      shadowRadius: rs.scale(16),
      shadowOffset: { width: 0, height: rs.verticalScale(6) },
      elevation: 6,
    },
    hairline: {
      height: rs.verticalScale(1.5),
      marginHorizontal: -rs.scale(18),
      marginBottom: rs.verticalScale(18),
    },
  });
