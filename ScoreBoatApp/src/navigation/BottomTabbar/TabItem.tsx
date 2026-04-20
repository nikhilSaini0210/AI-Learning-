import {
  Animated,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { GLOW_BORDER_RADIUS, ICON_WRAP_SIZE, TabItemProps } from './constants';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import Ripple from './Ripple';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';

const TabItem: FC<TabItemProps> = ({ tab, isActive, onPress }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const [rippleTrigger, setRippleTrigger] = useState(0);

  const iconScale = useRef(new Animated.Value(1)).current;
  const iconTranslate = useRef(new Animated.Value(0)).current;
  const labelOpacity = useRef(new Animated.Value(isActive ? 1 : 0)).current;
  const labelTranslate = useRef(
    new Animated.Value(isActive ? 0 : rs.verticalScale(4)),
  ).current;
  const dotOpacity = useRef(new Animated.Value(isActive ? 1 : 0)).current;
  const dotScale = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  const color = isActive ? Colors.gold : Colors.textMuted;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(iconTranslate, {
        toValue: isActive ? -rs.verticalScale(6) : 0,
        friction: 6,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.spring(iconScale, {
          toValue: isActive ? 1.22 : 0.92,
          friction: 5,
          tension: 140,
          useNativeDriver: true,
        }),
        Animated.spring(iconScale, {
          toValue: isActive ? 1.12 : 1,
          friction: 6,
          tension: 120,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(labelOpacity, {
          toValue: isActive ? 1 : 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(labelTranslate, {
          toValue: isActive ? 0 : rs.verticalScale(4),
          friction: 8,
          tension: 100,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(dotScale, {
          toValue: isActive ? 1 : 0,
          friction: 6,
          tension: 140,
          useNativeDriver: true,
        }),
        Animated.timing(dotOpacity, {
          toValue: isActive ? 1 : 0,
          duration: 160,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [isActive]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePress = useCallback(() => {
    setRippleTrigger(t => t + 1);
    onPress();
  }, [onPress]);

  const iconTransform = useMemo(
    () => [{ translateY: iconTranslate }, { scale: iconScale }],
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const labelTransform = useMemo(
    () => [{ translateY: labelTranslate }],
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const dotTransform = useMemo(
    () => [{ scale: dotScale }],
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <View style={styles.wrap}>
        <Ripple trigger={rippleTrigger} />

        <Animated.View style={[styles.iconWrap, { transform: iconTransform }]}>
          {isActive && (
            <Animated.View style={[styles.glowBg, { opacity: dotOpacity }]}>
              <LinearGradient
                colors={Colors.goldGradientFade}
                style={[
                  StyleSheet.absoluteFill,
                  { borderRadius: GLOW_BORDER_RADIUS },
                ]}
              />
            </Animated.View>
          )}
          <Icon
            iconFamily="MaterialCommunityIcons"
            name={isActive ? tab.icon : tab.iconOff}
            color={color}
            size={rs.font(20)}
          />
        </Animated.View>

        <Animated.Text
          style={[
            styles.label,
            { opacity: labelOpacity, transform: labelTransform, color },
          ]}
          numberOfLines={1}
        >
          {tab.label}
        </Animated.Text>

        <Animated.View
          style={[styles.dot, { opacity: dotOpacity, transform: dotTransform }]}
        />
      </View>
    </TouchableWithoutFeedback>
  );
};

export default TabItem;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: rs.verticalScale(10),
      paddingBottom: rs.verticalScale(6),
      minHeight: rs.verticalScale(56),
      position: 'relative',
    },
    iconWrap: {
      width: ICON_WRAP_SIZE,
      height: ICON_WRAP_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    glowBg: {
      ...StyleSheet.absoluteFill,
      borderRadius: rs.scale(18),
      overflow: 'hidden',
    },
    label: {
      fontSize: rs.font(10),
      fontFamily: Fonts.SemiBold,
      marginTop: rs.verticalScale(2),
      letterSpacing: rs.scale(0.3),
    },
    dot: {
      position: 'absolute',
      bottom: rs.verticalScale(2),
      width: rs.scale(4),
      height: rs.scale(4),
      borderRadius: rs.scale(2),
      backgroundColor: Colors.gold,
      shadowColor: Colors.gold,
      shadowOpacity: 0.8,
      shadowRadius: rs.scale(4),
      shadowOffset: { width: 0, height: 0 },
    },
  });
