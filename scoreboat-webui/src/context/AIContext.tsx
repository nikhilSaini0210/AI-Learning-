import {
  createContext,
  useState,
  useCallback,
  type FC,
  useEffect,
} from "react";
import type {
  AIContextType,
  AIFlashcardPayload,
  AIQuestionPayload,
  Flashcard,
  ProviderProps,
  QuestionResponse,
} from "../types";
import { aiService } from "../services/ai.service";
import { ApiError } from "../utils/ApiError";

const AIContext = createContext<AIContextType | undefined>(undefined);

const CACHE_TIME = 30 * 60 * 1000;

const setCache = (key: string, data: unknown) => {
  const cache = {
    data,
    expires: Date.now() + CACHE_TIME,
  };
  localStorage.setItem(key, JSON.stringify(cache));
};

const getCache = (key: string) => {
  const item = localStorage.getItem(key);

  if (!item) return null;

  try {
    const parsed = JSON.parse(item);

    if (Date.now() > parsed.expires) {
      localStorage.removeItem(key);
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
};

export const AIProvider: FC<ProviderProps> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [questionData, setQuestionData] = useState<QuestionResponse | null>(
    null,
  );

  const [flashcardLoading, setFlashcardLoading] = useState(true);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);

  const clearQuestion = useCallback(() => {
    setQuestionData(null);
    setFlashcards([]);
    setError(null);
    setLoading(false);
    setFlashcardLoading(false);

    localStorage.removeItem("ai_questions");
    localStorage.removeItem("ai_flashcards");
  }, []);

  useEffect(() => {
    const savedQuestions = getCache("ai_questions");
    const savedFlashcards = getCache("ai_flashcards");

    if (savedQuestions) {
      setQuestionData(savedQuestions);
      setLoading(false);
    } else {
      setLoading(false);
    }

    if (savedFlashcards) {
      setFlashcards(savedFlashcards);
      setFlashcardLoading(false);
    } else {
      setFlashcardLoading(false);
    }
  }, []);

  const generateAIQUestions = useCallback(
    async (payload: AIQuestionPayload) => {
      if (payload.isNewContext) {
        setLoading(true);
        setError(null);
        setQuestionData(null);
      }

      try {
        const response = await aiService.generateAIQuestions(payload);

        if (response.success) {
          const newQuestions = response.data ?? [];

          setQuestionData((prev) => {
            const updated = {
              questions: [...(prev?.questions ?? []), ...newQuestions],
            };

            if (payload.isSave) {
              setCache("ai_questions", updated);
            }

            return updated;
          });
          const remainingQuestions = payload.batchSize - response.count;

          if (remainingQuestions > 0) {
            await generateAIQUestions({
              ...payload,
              isNewContext: false,
              batchSize: remainingQuestions,
            });
          }
        }
      } catch (error: unknown) {
        if (payload.isNewContext) {
          if (error instanceof ApiError) {
            setError(error.message || "Failed to generate questions");
          } else {
            setError("Failed to generate questions");
          }
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const generateAIFlashcards = async (
    payload: AIFlashcardPayload,
    existingCards: Flashcard[] = [],
  ) => {
    if (payload.isNewContext) {
      setFlashcardLoading(true);
      setFlashcards([]);
      setError(null);
    }
    try {
      const response = await aiService.generateAIFlashcards({
        ...payload,
        batchSize: payload.batchSize - existingCards.length,
      });

      if (response.success) {
        const newCards = response.data ?? [];
        const updatedCards = [...existingCards, ...newCards];
        setFlashcards(updatedCards);
        if (payload.isSave) {
          setCache("ai_flashcards", updatedCards);
        }
        const remainingCards = payload.batchSize - updatedCards.length;
        if (remainingCards > 0) {
          await generateAIFlashcards(
            { ...payload, isNewContext: false },
            updatedCards,
          );
        }
      }
    } catch (error: unknown) {
      if (payload.isNewContext) {
        if (error instanceof ApiError) {
          setError(error.message || "Failed to generate flashcards");
        } else {
          setError("Failed to generate flashcards");
        }
      }
    } finally {
      setFlashcardLoading(false);
    }
  };

  const value: AIContextType = {
    loading,
    error,
    questionData,
    flashcardLoading,
    flashcards,
    clearQuestion,
    generateAIQUestions,
    generateAIFlashcards,
  };

  return <AIContext.Provider value={value}>{children}</AIContext.Provider>;
};

export default AIContext;
