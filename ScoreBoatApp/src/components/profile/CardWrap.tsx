import { Animated, StyleSheet } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

interface Props {
  enterAnim: Animated.Value;
  children: React.ReactNode;
  style?: object;
}

const CardWrap: FC<Props> = ({ enterAnim, style, children }) => {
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
                outputRange: [rs.verticalScale(20), 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

export default CardWrap;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(18),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      marginBottom: rs.verticalScale(20),
    },
  });
