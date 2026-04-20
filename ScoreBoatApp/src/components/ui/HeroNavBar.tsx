import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import React, { FC, ReactNode, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import HairLine from './HairLine';
import { universalStyles } from '../../styles';
import { useTheme } from '../../hooks';

interface Props {
  label: string;
  heading?: string;
  children?: ReactNode;
  style?: ViewStyle | ViewStyle[];
  subHeading?: string;
  isHairline?: boolean;
}

const HeroNavBar: FC<Props> = ({
  label,
  heading,
  subHeading,
  isHairline = true,
  children,
  style,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const heroAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(heroAnim, {
      toValue: 1,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      animation.stop();
    };
  }, [heroAnim]);

  return (
    <>
      <Animated.View
        style={[
          styles.hero,
          style,
          universalStyles.paddingHorizontal,
          {
            opacity: heroAnim,
            transform: [
              {
                translateY: heroAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-rs.verticalScale(14), 0],
                }),
              },
            ],
          },
        ]}
      >
        <View>
          <Text style={styles.heroLabel}>{label}</Text>
          {heading && <Text style={styles.heroTitle}>{heading}</Text>}
        </View>
        {children}
      </Animated.View>
      {isHairline && <HairLine style={universalStyles.paddingHorizontal} />}

      {subHeading && (
        <Animated.Text
          style={[
            styles.subHeading,
            universalStyles.paddingHorizontal,
            { opacity: heroAnim },
          ]}
        >
          {subHeading}
        </Animated.Text>
      )}
    </>
  );
};

export default HeroNavBar;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    hero: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: rs.verticalScale(52),
      paddingBottom: rs.verticalScale(14),
    },
    heroLabel: {
      fontSize: rs.font(12.5),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(2),
    },
    heroTitle: {
      fontSize: rs.font(26),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
    },
    subHeading: {
      fontSize: rs.font(14),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
      marginBottom: rs.verticalScale(20),
    },
  });
