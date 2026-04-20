import { useCallback, useEffect, useRef, useState } from 'react';
import { Flashcard } from './interface';
import { aiApi } from '../../api';

interface UseFlashcardsReturn {
  flashcards: Flashcard[];
  loading: boolean;
  error: string | null;
  getFlashcards: (params: {
    exam: string;
    subject: string;
    keywords: string[];
  }) => Promise<void>;
  reset: () => void;
}

const MAX_RETRY_ATTEMPTS = 2;
const CONCURRENCY_LIMIT = 5;

export const useMockFlashcards = (): UseFlashcardsReturn => {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const callIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const reset = useCallback(() => {
    setFlashcards([]);
    setError(null);
    setLoading(false);
  }, []);

  const fetchOne = useCallback(
    async (
      keyword: string,
      exam: string,
      subject: string,
      signal: AbortSignal,
    ): Promise<Flashcard | null> => {
      if (signal.aborted) return null;

      const res = await aiApi.generateFlashcards({
        exam,
        subject,
        topic: keyword,
        batchSize: 1,
        isNewContext: true,
      });

      if (signal.aborted) return null;

      const card = (res?.data?.data as Flashcard[])?.[0] ?? null;

      console.log('Generated flashcard for', keyword, card);

      return card;
    },
    [],
  );

  const fetchWithLimit = useCallback(
    async (
      keywords: string[],
      exam: string,
      subject: string,
      signal: AbortSignal,
    ): Promise<Map<string, Flashcard>> => {
      const resultMap = new Map<string, Flashcard>();
      const queue = [...keywords];
      const inFlight: Promise<void>[] = [];

      const runNext = async (keyword: string) => {
        const card = await fetchOne(keyword, exam, subject, signal);
        if (card?.concept) {
          resultMap.set(keyword, card);
        }
      };

      for (const keyword of queue) {
        const p = runNext(keyword).then(() => {
          inFlight.splice(inFlight.indexOf(p), 1);
        });
        inFlight.push(p);

        if (inFlight.length >= CONCURRENCY_LIMIT) {
          await Promise.race(inFlight);
        }
      }

      await Promise.allSettled(inFlight);

      return resultMap;
    },
    [fetchOne],
  );

  const getFlashcards = useCallback(
    async ({
      exam,
      subject,
      keywords,
    }: {
      exam: string;
      subject: string;
      keywords: string[];
    }) => {
      if (!exam?.trim() || !subject?.trim() || !keywords?.length) {
        setFlashcards([]);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const { signal } = controller;

      const currentCallId = ++callIdRef.current;

      setFlashcards([]);
      setLoading(true);
      setError(null);

      try {
        const uniqueKeywords = [
          ...new Set(keywords.map(k => k.trim()).filter(Boolean)),
        ];

        const accumulated = new Map<string, Flashcard>();

        let resultMap = await fetchWithLimit(
          uniqueKeywords,
          exam,
          subject,
          signal,
        );

        if (signal.aborted || callIdRef.current !== currentCallId) return;

        for (const [kw, card] of resultMap) {
          accumulated.set(kw, card);
        }

        let missing = uniqueKeywords.filter(kw => !accumulated.has(kw));

        let attempt = 0;
        while (missing.length > 0 && attempt < MAX_RETRY_ATTEMPTS) {
          attempt++;

          if (signal.aborted || callIdRef.current !== currentCallId) return;

          resultMap = await fetchWithLimit(missing, exam, subject, signal);

          if (signal.aborted || callIdRef.current !== currentCallId) return;

          for (const [kw, card] of resultMap) {
            accumulated.set(kw, card);
          }

          missing = missing.filter(kw => !accumulated.has(kw));
        }

        if (missing.length > 0) {
          console.warn(
            `[useFlashcards] Still missing after ${MAX_RETRY_ATTEMPTS} retries:`,
            missing,
          );
        }

        if (callIdRef.current === currentCallId) {
          const ordered = uniqueKeywords
            .map(kw => accumulated.get(kw))
            .filter((c): c is Flashcard => c !== undefined);

          setFlashcards(ordered);
        }
      } catch (err: any) {
        if (signal.aborted) return;

        if (callIdRef.current === currentCallId) {
          console.error('[useFlashcards] Error:', err);
          setError(err?.message ?? 'Something went wrong');
          setFlashcards([]);
        }
      } finally {
        if (callIdRef.current === currentCallId) {
          setLoading(false);
        }
      }
    },
    [fetchWithLimit],
  );

  return {
    flashcards,
    loading,
    error,
    reset,
    getFlashcards,
  };
};
