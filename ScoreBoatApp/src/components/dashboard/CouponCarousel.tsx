import { Animated, FlatList, StyleSheet, View } from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Coupon } from '../../api';
import { useTheme } from '../../hooks';
import { rs } from '../../utils';
import { AUTO_SCROLL_MS, CARD_GAP, CARD_W } from './contsants';
import CouponCard from './CouponCard';
import DotIndicator from './DotIndicator';

interface Props {
  coupons: Coupon[];
  loading?: boolean;
  enterAnim?: Animated.Value;
}

const CouponCarousel: FC<Props> = ({ coupons, loading, enterAnim }) => {
  const { Colors } = useTheme();

  const [activeIndex, setActiveIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isDragging = useRef(false);

  const validCoupons = useMemo(
    () => coupons.filter(c => new Date(c.expiresAt).getTime() > Date.now()),
    [coupons],
  );

  useEffect(() => {
    if (validCoupons.length <= 1) return;

    const start = () => {
      timerRef.current = setInterval(() => {
        if (isDragging.current) return;
        setActiveIndex(prev => {
          const next = (prev + 1) % validCoupons.length;
          flatRef.current?.scrollToIndex({ index: next, animated: true });
          return next;
        });
      }, AUTO_SCROLL_MS);
    };

    start();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [validCoupons.length]);

  const onScrollBeginDrag = useCallback(() => {
    isDragging.current = true;
  }, []);

  const onScrollEndDrag = useCallback(() => {
    isDragging.current = false;
  }, []);

  const onMomentumEnd = useCallback(
    (e: any) => {
      const idx = Math.round(e.nativeEvent.contentOffset.x / CARD_W);
      setActiveIndex(Math.max(0, Math.min(idx, validCoupons.length - 1)));
    },
    [validCoupons.length],
  );

  const wrapStyle = useMemo(() => {
    if (!enterAnim) return {};
    return {
      opacity: enterAnim,
      transform: [
        {
          translateY: enterAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [rs.verticalScale(16), 0],
          }),
        },
      ],
    };
  }, [enterAnim]);

  if (loading) {
    return (
      <Animated.View style={[wrapStyle, { marginBottom: rs.verticalScale(8) }]}>
        <View
          style={[
            styles.wrap,
            {
              backgroundColor: Colors.bgDarkBlue,
              borderColor: Colors.borderDarkBlue,
            },
          ]}
        />
      </Animated.View>
    );
  }

  if (!validCoupons.length) return null;

  return (
    <Animated.View style={[wrapStyle, { marginBottom: rs.verticalScale(4) }]}>
      <FlatList
        ref={flatRef}
        data={validCoupons}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + CARD_GAP}
        snapToAlignment="start"
        decelerationRate={'fast'}
        keyExtractor={it => it._id}
        renderItem={({ item, index }) => (
          <CouponCard item={item} index={index} />
        )}
        onScrollBeginDrag={onScrollBeginDrag}
        onScrollEndDrag={onScrollEndDrag}
        onMomentumScrollEnd={onMomentumEnd}
        getItemLayout={(_, index) => ({
          length: CARD_W + CARD_GAP,
          offset: (CARD_W + CARD_GAP) * index,
          index,
        })}
        contentContainerStyle={{ paddingRight: rs.scale(12) }}
      />
      <DotIndicator total={validCoupons.length} active={activeIndex} />
    </Animated.View>
  );
};

export default CouponCarousel;

const styles = StyleSheet.create({
  wrap: {
    height: rs.verticalScale(140),
    borderRadius: rs.moderateScale(18),
    borderWidth: 1,
    marginBottom: rs.verticalScale(12),
  },
});
