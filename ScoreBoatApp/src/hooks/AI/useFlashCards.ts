import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AIFlashcardPayload,
  CardStatus,
  Flashcard,
  FlashCardState,
  UseFlashCardsParams,
  UseFlashCardsResult,
} from './interface';
import { Animated } from 'react-native';
import { BATCH_SIZE, delay, makeCacheKey, progressPct } from './constant';
import { aiApi } from '../../api';
import { getApiError } from '../../utils';
import { mmkvDelete, mmkvGet, mmkvSet } from '../../core/mmkv';
import { selectSubscription, useAuthStore } from '../../store/auth.store';

export const useFlashCards = ({
  exam,
  subject,
  topic,
  batchSize = BATCH_SIZE,
}: UseFlashCardsParams): UseFlashCardsResult => {
  const subscription = useAuthStore(selectSubscription);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [cardStates, setCardStates] = useState<FlashCardState[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [genStep, setGenStep] = useState(0);
  const [genProgress, setGenProgress] = useState(0);
  const [neverLoaded, setNeverLoaded] = useState(true);
  const [done, setDone] = useState(false);
  const [masterCount, setMasterCount] = useState<number>(0);
  const [totalCards, setTotalCards] = useState<number>(0);
  const doneAnim = useRef(new Animated.Value(0)).current;

  const cacheKey = useMemo(
    () => makeCacheKey(exam, subject, topic),
    [exam, subject, topic],
  );

  const cacheKeyRef = useRef(cacheKey);

  useEffect(() => {
    cacheKeyRef.current = cacheKey;
  }, [cacheKey]);

  const fetchBatch = async (
    payload: AIFlashcardPayload,
    existing: Flashcard[],
  ): Promise<Flashcard[]> => {
    const res = await aiApi.generateFlashcards({
      exam: payload.exam,
      subject: payload.subject,
      topic: payload.topic,
      batchSize: payload.batchSize - existing.length,
      isNewContext: payload.isNewContext,
    });
    return (res.data?.data as Flashcard[]) ?? [];
  };

  const run = useCallback(
    async (forceRefresh: boolean) => {
      const key = cacheKeyRef.current;
      setLoading(true);
      setError(null);
      setDone(false);
      setCurrentIdx(0);
      setNeverLoaded(true);
      setMasterCount(0);
      setTotalCards(0);
      doneAnim.setValue(0);

      if (!forceRefresh) {
        const cached = mmkvGet<Flashcard[]>(key);
        if (cached.ok && cached.value.length > 0) {
          setCards(cached.value);
          setCardStates(
            cached.value.map(c => ({
              card: c,
              status: 'pending' as CardStatus,
            })),
          );
          setTotalCards(cached.value.length);
          setMasterCount(0);
          setNeverLoaded(false);
          setLoading(false);
          return;
        }
      } else {
        mmkvDelete(key);
      }

      setCards([]);
      setCardStates([]);
      setGenStep(0);
      setGenProgress(10);

      await delay(600);
      setGenStep(1);
      setGenProgress(30);

      await delay(500);
      setGenStep(2);
      setGenProgress(55);

      let allCards: Flashcard[] = [];
      try {
        const basePayload: AIFlashcardPayload = {
          exam,
          subject,
          topic,
          batchSize: Math.min(
            batchSize,
            subscription?.flashCardsRemainingThisWeek || batchSize,
          ),
          isNewContext: true,
        };

        const first = await fetchBatch(basePayload, []);
        allCards = first;

        setGenStep(3);
        setGenProgress(progressPct(allCards.length, batchSize, 99));
        applyCards(allCards);

        if (allCards.length > 0 && totalCards === 0) {
          setTotalCards(allCards.length);
        }

        const remainingCards = basePayload.batchSize - allCards.length;

        while (allCards.length < batchSize && remainingCards > 0) {
          const more = await fetchBatch(
            { ...basePayload, isNewContext: false },
            allCards,
          );
          if (!more.length) break;
          allCards = [...allCards, ...more];
          setGenProgress(progressPct(allCards.length, batchSize, 99));
          applyCards(allCards);
          if (allCards.length > 0 && totalCards === 0) {
            setTotalCards(allCards.length);
          }
        }

        if (allCards.length > 0) {
          mmkvSet(key, allCards);
        }

        setGenProgress(100);
        setNeverLoaded(false);
        await delay(350);
      } catch (err: any) {
        const errorCon = getApiError(err);
        setError(
          errorCon?.userMessage ??
            errorCon?.message ??
            'Failed to generate flash cards',
        );
      } finally {
        setLoading(false);
      }
    },
    [
      batchSize,
      doneAnim,
      exam,
      subject,
      subscription?.flashCardsRemainingThisWeek,
      topic,
      totalCards,
    ],
  );

  const applyCards = (list: Flashcard[]) => {
    setCards(list);
    setCardStates(
      list.map(c => ({ card: c, status: 'pending' as CardStatus })),
    );
  };

  useEffect(() => {
    return () => {
      mmkvDelete(cacheKeyRef.current);
    };
  }, []);

  useEffect(() => {
    run(false);
  }, [run]);

  const gotIt = useCallback(() => {
    setCardStates(prev => {
      const next = [...prev];
      next[currentIdx] = { ...next[currentIdx], status: 'got_it' };
      return next;
    });
    const newMaster = masterCount + 1;
    setMasterCount(newMaster);
    if (newMaster >= totalCards) {
      setDone(true);
      Animated.spring(doneAnim, {
        toValue: 1,
        friction: 7,
        tension: 60,
        useNativeDriver: true,
      }).start();
    } else {
      setCurrentIdx(idx => {
        const nextIdx = idx + 1;
        return nextIdx < cards.length ? nextIdx : idx;
      });
    }
  }, [currentIdx, masterCount, totalCards, cards.length, doneAnim]);

  const reviewAgain = useCallback(() => {
    setCards(prev => {
      const next = [...prev];
      const card = next.splice(currentIdx, 1)[0];
      next.push(card);
      return next;
    });
    setCardStates(prev => {
      const next = [...prev];
      const state = next.splice(currentIdx, 1)[0];
      next.push({ ...state, status: 'review_again' });
      return next;
    });
    setCurrentIdx(idx => Math.min(idx, cards.length - 2));
  }, [currentIdx, cards.length]);

  const prevCard = useCallback(() => {
    setCurrentIdx(idx => Math.max(0, idx - 1));
  }, []);

  const restart = useCallback(() => {
    setDone(false);
    setCurrentIdx(0);
    setMasterCount(0);
    doneAnim.setValue(0);
    setCards(prev => {
      const seen = new Set<string>();
      return prev.filter(c => {
        if (seen.has(c.heading)) return false;
        seen.add(c.heading);
        return true;
      });
    });
    setCardStates(prev => {
      const seen = new Set<string>();
      return prev
        .filter(s => {
          if (seen.has(s.card.heading)) return false;
          seen.add(s.card.heading);
          return true;
        })
        .map(s => ({ ...s, status: 'pending' as CardStatus }));
    });
  }, [doneAnim]);

  const regenerate = useCallback(() => run(true), [run]);

  const gotItCount = masterCount;

  return {
    cards,
    cardStates,
    currentIdx,
    loading,
    error,
    genStep,
    genProgress,
    neverLoaded,
    done,
    doneAnim,
    gotItCount,
    totalCards,
    gotIt,
    reviewAgain,
    prevCard,
    restart,
    regenerate,
  };
};
