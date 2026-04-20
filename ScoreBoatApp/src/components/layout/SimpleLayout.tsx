import {
  Animated,
  Easing,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import React, {
  FC,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import {
  AtomIcon,
  BookOpenIcon,
  GradCap,
  PencilIcon,
  Ruler,
  TrophyIcon,
} from '../../assets/icons';
import { SHADOW_BASE, universalStyles } from '../../styles';
import GridOverlay from './GridOverlay';
import { useTheme } from '../../hooks';
import { ICON_DELAYS } from './constants';
import { AnimatedTransformMember, IconAnimatedStyle } from './interface';

interface Props {
  children: ReactNode;
  isScrollable?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
}

const SimpleLayout: FC<Props> = ({
  children,
  isScrollable = true,
  onRefresh,
  refreshing,
}) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);

  const scanAnim = useRef(new Animated.Value(0)).current;
  const gridAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  const iconAnims = useRef(
    ICON_DELAYS.map(() => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    const makeIconAnim = (anim: Animated.Value, delay: number) =>
      Animated.timing(anim, {
        toValue: 1,
        duration: 700,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });

    const sequence = Animated.sequence([
      Animated.timing(gridAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(contentAnim, {
          toValue: 1,
          duration: 400,
          delay: 200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        ...iconAnims.map((anim, i) => makeIconAnim(anim, ICON_DELAYS[i])),
      ]),
    ]);

    sequence.start();

    return () => {
      sequence.stop();
      gridAnim.setValue(0);
      scanAnim.setValue(0);
      contentAnim.setValue(0);
      iconAnims.forEach(a => a.setValue(0));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const iconStyle = useCallback(
    (
      anim: Animated.Value,
      fromScale = 0.7,
      fromRotate?: string,
    ): IconAnimatedStyle => {
      const transform: AnimatedTransformMember[] = [
        {
          scale: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [fromScale, 1],
          }),
        },
      ];

      if (fromRotate !== undefined) {
        transform.push({
          rotate: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [fromRotate, '0deg'],
          }),
        });
      }

      return { opacity: anim, transform };
    },
    [],
  );

  const iconStyles = useMemo(
    () => ({
      book: iconStyle(iconAnims[0], 0.7),
      cap: iconStyle(iconAnims[1], 0.6, '-15deg'),
      pencil: iconStyle(iconAnims[2], 0.6, '20deg'),
      atom: iconStyle(iconAnims[3], 0.5, '-10deg'),
      ruler: iconStyle(iconAnims[4], 0.65, '10deg'),
      trophyCenter: iconStyle(iconAnims[5], 0.4, '-8deg'),
    }),
    [iconStyle, iconAnims],
  );

  const iconSizes = useMemo(
    () => ({
      book: rs.scale(120),
      cap: rs.scale(110),
      pencil: rs.scale(90),
      atom: rs.scale(100),
      ruler: rs.scale(80),
      trophy: rs.scale(160),
    }),
    [],
  );

  const content = useMemo(() => {
    if (!isScrollable) {
      return children ?? null;
    }

    const refreshControl =
      typeof onRefresh === 'function' ? (
        <RefreshControl
          refreshing={!!refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.gold}
          colors={[Colors.gold]}
        />
      ) : undefined;

    return (
      <ScrollView
        style={s.flex}
        contentContainerStyle={universalStyles.scollCon}
        showsVerticalScrollIndicator={false}
        bounces
        keyboardShouldPersistTaps="handled"
        refreshControl={refreshControl}
      >
        {children}
        <View style={s.scrollFooter} />
      </ScrollView>
    );
  }, [isScrollable, onRefresh, refreshing, Colors, s, children]);

  return (
    <View style={s.screen}>
      <LinearGradient
        colors={[Colors.bg0, Colors.bg1, Colors.bg2, Colors.bg1]}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      <GridOverlay anim={gridAnim} />

      <Animated.View style={[s.iconBook, iconStyles.book]} pointerEvents="none">
        <BookOpenIcon s={iconSizes.book} c={Colors.iconPrimaryBlueLight} />
      </Animated.View>

      <Animated.View style={[s.iconCap, iconStyles.cap]} pointerEvents="none">
        <GradCap s={iconSizes.cap} c={Colors.iconNavyDeep} />
      </Animated.View>

      <Animated.View
        style={[s.iconPencil, iconStyles.pencil]}
        pointerEvents="none"
      >
        <PencilIcon s={iconSizes.pencil} c={Colors.iconPrimaryBlueFaint} />
      </Animated.View>

      <Animated.View style={[s.iconAtom, iconStyles.atom]} pointerEvents="none">
        <AtomIcon s={iconSizes.atom} c={Colors.iconNavySoft} />
      </Animated.View>

      <Animated.View
        style={[s.iconTrophyLeft, iconStyles.ruler]}
        pointerEvents="none"
      >
        <Ruler s={iconSizes.ruler} c={Colors.iconPrimaryBlueSoft} />
      </Animated.View>

      <Animated.View
        style={[s.iconTrophyCenter, iconStyles.trophyCenter]}
        pointerEvents="none"
      >
        <TrophyIcon s={iconSizes.trophy} c={Colors.iconPrimaryBlue} />
      </Animated.View>

      <LinearGradient
        colors={Colors.gradientSurfaceFade}
        style={s.bottomVignette}
        pointerEvents="none"
      />

      {content}
    </View>
  );
};

export default SimpleLayout;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: Colors.bg0,
    },
    flex: {
      flex: 1,
    },
    scrollFooter: {
      height: rs.verticalScale(40),
    },
    iconBook: {
      position: 'absolute',
      top: -rs.verticalScale(20),
      left: -rs.scale(20),
      shadowColor: Colors.shadowAccent,
      shadowOpacity: 0.12,
      shadowRadius: rs.scale(40),
      shadowOffset: { width: rs.scale(10), height: rs.verticalScale(20) },
    },
    iconCap: {
      position: 'absolute',
      bottom: rs.verticalScale(40),
      right: -rs.scale(40),
      shadowColor: Colors.shadowAccent,
      shadowOpacity: 0.08,
      shadowRadius: rs.scale(30),
      ...SHADOW_BASE,
    },
    iconPencil: {
      position: 'absolute',
      top: rs.verticalScale(55),
      right: -rs.scale(10),
      shadowColor: Colors.shadowAccent,
      shadowOpacity: 0.07,
      shadowRadius: rs.scale(20),
      ...SHADOW_BASE,
    },
    iconAtom: {
      position: 'absolute',
      top: rs.verticalScale(280),
      left: -rs.scale(30),
      shadowColor: Colors.shadowAccent,
      shadowOpacity: 0.06,
      shadowRadius: rs.scale(25),
      ...SHADOW_BASE,
    },
    iconTrophyLeft: {
      position: 'absolute',
      bottom: rs.verticalScale(100),
      left: rs.scale(10),
      shadowColor: Colors.shadowAccent,
      shadowOpacity: 0.08,
      shadowRadius: rs.scale(20),
      ...SHADOW_BASE,
    },
    iconTrophyCenter: {
      position: 'absolute',
      top: '35%',
      alignSelf: 'center',
      left: rs.wp(50) - rs.scale(80),
      shadowColor: Colors.shadowAccent,
      shadowOpacity: 0.15,
      shadowRadius: rs.scale(50),
      ...SHADOW_BASE,
    },
    bottomVignette: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: rs.verticalScale(100),
    },
  });
