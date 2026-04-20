import { Animated, Easing, StyleSheet } from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { StatCard } from '../ui';
import { useAuth, useTheme } from '../../hooks';
import {
  BookshelfIcon,
  ClipBoardIcon,
  FlashCardIcon,
} from '../../assets/icons';

const Stats: FC = () => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(), []);
  const { subscription } = useAuth();
  const statsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(70, [
      Animated.timing(statsAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [statsAnim]);

  return (
    <Animated.View
      style={[
        s.statsRow,
        {
          opacity: statsAnim,
          transform: [
            {
              translateY: statsAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(16), 0],
              }),
            },
          ],
        },
      ]}
    >
      {subscription && (
        <>
          <StatCard
            icon={<BookshelfIcon s={rs.font(18)} c={Colors.gold} />}
            value={subscription?.examsUsed}
            label="Exams Taken"
            delay={0}
            style={s.statItem}
          />
          <StatCard
            icon={<ClipBoardIcon s={rs.font(18)} c={Colors.mock} />}
            value={subscription?.mockTestsUsed}
            label="Mock Tests Taken"
            accent={Colors.mock}
            delay={80}
            style={s.statItem}
          />
          <StatCard
            icon={<FlashCardIcon s={rs.font(18)} c={Colors.flashCard} />}
            value={subscription?.flashCardsRemainingThisWeek}
            label="Cards/Week"
            accent={Colors.flashCard}
            delay={160}
            style={s.statItem}
          />
        </>
      )}
    </Animated.View>
  );
};

export default Stats;

const getStyles = () =>
  StyleSheet.create({
    statsRow: {
      flexDirection: 'row',
      gap: rs.scale(10),
      marginBottom: rs.verticalScale(24),
    },
    statItem: {
      minHeight: rs.verticalScale(100),
    },
  });
