import { Animated, StyleSheet, Text } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import { CircleIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

const UnsavedBadge: FC<{ dirty: boolean }> = ({ dirty }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: dirty ? 1 : 0,
      friction: 6,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [dirty, anim]);

  return (
    <Animated.View
      style={[
        styles.badge,
        {
          opacity: anim,
          transform: [
            { scale: anim },
            {
              translateX: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.scale(20), 0],
              }),
            },
          ],
        },
      ]}
    >
      <CircleIcon s={rs.font(6)} c={Colors.gold} />
      <Text style={styles.text}>Unsaved changes</Text>
    </Animated.View>
  );
};

export default UnsavedBadge;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(5),
      backgroundColor: Colors.rankBg1,
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      borderRadius: rs.scale(20),
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(4),
    },
    text: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Medium,
      color: Colors.gold,
    },
  });
