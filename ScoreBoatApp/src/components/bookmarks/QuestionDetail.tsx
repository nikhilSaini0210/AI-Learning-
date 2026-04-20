import { Animated, Easing } from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { QuestionData } from '../../api';
import { rs } from '../../utils';
import {
  CardTopBandge,
  ExplanationCard,
  KeyWords,
  Option,
  Question,
  QuestionCTA,
} from '../Question';
import { universalStyles } from '../../styles';
import { CheckIcon, RefreshIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  q: QuestionData;
  enterAnim: Animated.Value;
}

const QuestionDetail: FC<Props> = ({ q, enterAnim }) => {
  const { Colors } = useTheme();
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const explanationH = useRef(new Animated.Value(0)).current;
  const correctFlash = useRef(new Animated.Value(0)).current;
  const flashAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const explanationAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  const correctIdx = useMemo(
    () => (q?.correctAnswer ?? 1) - 1,
    [q?.correctAnswer],
  );

  useEffect(() => {
    return () => {
      flashAnimRef.current?.stop();
      explanationAnimRef.current?.stop();
    };
  }, []);

  const enterAnimStyle = useMemo(
    () => ({
      opacity: enterAnim,
      transform: [
        {
          translateY: enterAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [rs.verticalScale(30), 0],
          }),
        },
      ],
    }),
    [enterAnim],
  );

  const handleOptionPress = useCallback(
    (idx: number) => {
      if (revealed) return;
      setSelected(idx);
    },
    [revealed],
  );

  const handleReveal = useCallback(() => {
    flashAnimRef.current?.stop();
    explanationAnimRef.current?.stop();

    if (!revealed) {
      setRevealed(true);
      flashAnimRef.current = Animated.sequence([
        Animated.timing(correctFlash, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(correctFlash, {
          toValue: 0,
          duration: 400,
          delay: 600,
          useNativeDriver: true,
        }),
      ]);
      flashAnimRef.current.start();

      explanationAnimRef.current = Animated.timing(explanationH, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      });
      explanationAnimRef.current.start();
    } else {
      setRevealed(false);
      setSelected(null);
      correctFlash.setValue(0);

      explanationAnimRef.current = Animated.timing(explanationH, {
        toValue: 0,
        duration: 260,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: false,
      });
      explanationAnimRef.current.start();
    }
  }, [revealed, correctFlash, explanationH]);

  const ctaIcon = useMemo(
    () =>
      revealed ? (
        <RefreshIcon c={Colors.textSecondary} s={rs.font(15)} />
      ) : (
        <CheckIcon c={Colors.bgDeep} s={rs.font(15)} />
      ),
    [revealed, Colors.textSecondary, Colors.bgDeep],
  );

  const hasOptions = q?.options && q.options.length > 0;
  const hasKeywords = q?.keywords && q.keywords.length > 0;

  return (
    <Animated.View style={[universalStyles.flex, enterAnimStyle]}>
      <CardTopBandge subject={q?.subject} difficulty={q?.difficulty} />

      <Question question={q?.question} />

      {hasOptions ? (
        <Option
          options={q.options}
          onPress={handleOptionPress}
          revealed={revealed}
          correctIdx={correctIdx}
          selected={selected}
        />
      ) : null}

      <QuestionCTA
        label={revealed ? 'Try Again' : 'Check Answer'}
        onPress={handleReveal}
        variant={revealed ? 'revealed' : 'primary'}
        icon={ctaIcon}
      />

      <ExplanationCard exp={q?.explanation} enterAnim={explanationH} />

      {hasKeywords ? <KeyWords keywords={q.keywords} /> : null}
    </Animated.View>
  );
};

export default QuestionDetail;
