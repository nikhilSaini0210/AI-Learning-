import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import React, { FC, ReactNode, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import BackButton from './BackButton';
import { AppColors, Fonts } from '../../constants';
import UnsavedBadge from './UnsavedBadge';
import { universalStyles } from '../../styles';
import HairLine from './HairLine';
import EmptyView from './EmptyView';
import { useTheme } from '../../hooks';

interface Props {
  isBack?: boolean;
  title: string;
  children?: ReactNode;
  dirty?: boolean;
  isInnerActive?: boolean;
  style?: ViewStyle | ViewStyle[];
  innerStyle?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle | TextStyle[];
  icon?: ReactNode;
  hairLineStyle?: ViewStyle | ViewStyle[];
  onGotoBack?: () => void;
  isEmpty?: boolean;
  withSubTitle?: boolean;
  subtitle?: string;
  withSubtitleStyle?: ViewStyle | ViewStyle[];
  subTitleStyle?: TextStyle | TextStyle[];
}

const Navbar: FC<Props> = ({
  children,
  dirty = false,
  title,
  isBack = true,
  style,
  isInnerActive = false,
  innerStyle,
  textStyle,
  icon: Icon,
  hairLineStyle,
  onGotoBack,
  isEmpty = false,
  withSubTitle = false,
  subtitle,
  withSubtitleStyle,
  subTitleStyle,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const heroAnim = useRef(new Animated.Value(0)).current;
  const heroSlide = useRef(new Animated.Value(-rs.verticalScale(20))).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    animRef.current = Animated.parallel([
      Animated.timing(heroAnim, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroSlide, {
        toValue: 0,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animRef.current.start();

    return () => {
      animRef.current?.stop();
    };
  }, [heroAnim, heroSlide]);

  const renderLeadingSlot = () => {
    if (isBack) return <BackButton backtitle="Back" onGotoBack={onGotoBack} />;
    if (isEmpty) return <EmptyView />;
    return null;
  };

  const renderTitle = () => {
    if (isInnerActive) {
      return (
        <View style={[styles.navInner, innerStyle]}>
          {Icon ?? null}
          <Text style={[styles.navTitle, textStyle]} numberOfLines={1}>
            {title}
          </Text>
        </View>
      );
    }

    if (withSubTitle) {
      return (
        <View style={[styles.withSubtitle, withSubtitleStyle]}>
          <Text
            style={[styles.navTitle, textStyle, universalStyles.flex]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {!!subtitle && (
            <Text
              style={[styles.navTitle, subTitleStyle, universalStyles.flex]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          )}
        </View>
      );
    }

    return (
      <Text
        style={[styles.navTitle, textStyle, universalStyles.flex]}
        numberOfLines={1}
      >
        {title}
      </Text>
    );
  };

  return (
    <>
      <Animated.View
        style={[
          styles.heroWrap,
          { opacity: heroAnim, transform: [{ translateY: heroSlide }] },
        ]}
      >
        <View style={[styles.navBar, style]}>
          {renderLeadingSlot()}
          {renderTitle()}
          {children ?? <UnsavedBadge dirty={dirty} />}
        </View>
      </Animated.View>

      <View style={[universalStyles.paddingHorizontal, hairLineStyle]}>
        <HairLine style={styles.hairline} />
      </View>
    </>
  );
};

export default Navbar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    heroWrap: {
      marginBottom: rs.verticalScale(20),
    },
    navBar: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    navTitle: {
      fontSize: rs.font(20),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
    },
    navInner: {
      paddingHorizontal: rs.scale(12),
      paddingVertical: rs.verticalScale(5),
      borderRadius: rs.scale(20),
      borderWidth: 1,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: rs.scale(6),
    },
    hairline: {
      height: rs.verticalScale(1.5),
      marginBottom: 0,
    },
    withSubtitle: {
      gap: rs.scale(2),
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: rs.scale(12),
    },
  });
