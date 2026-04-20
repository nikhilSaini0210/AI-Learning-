import { Animated } from 'react-native';
import { Difficulty, GenQPayload } from '../../api';

export type CardStatus = 'pending' | 'got_it' | 'review_again';

export interface Flashcard {
  topic: string;
  heading: string;
  concept: string;
  difficulty: Difficulty;
  keywords: string[];
  subject: string;
}

export interface FlashCardState {
  card: Flashcard;
  status: CardStatus;
}

export interface AIFlashcardPayload {
  exam: string;
  subject: string;
  topic: string;
  batchSize: number;
  isNewContext?: boolean;
}

export interface UseFlashCardsParams {
  exam: string;
  subject: string;
  topic: string;
  batchSize?: number;
}

export interface UseFlashCardsResult {
  // ── Data ────────────────────────────────────────────────────────────────
  cards: Flashcard[];
  cardStates: FlashCardState[];
  currentIdx: number;

  // ── Generation status ────────────────────────────────────────────────────
  loading: boolean;
  error: string | null;
  genStep: number; // 0–3: which animated step is active
  genProgress: number; // 0–100: progress bar value
  neverLoaded: boolean; // true until first successful load

  // ── Session state ────────────────────────────────────────────────────────
  done: boolean;
  doneAnim: Animated.Value;
  gotItCount: number;
  totalCards: number;

  // ── Actions ──────────────────────────────────────────────────────────────
  gotIt: () => void;
  reviewAgain: () => void;
  prevCard: () => void;
  restart: () => void;
  regenerate: () => void; // force-refresh from API, clears cache
}

export interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  keywords: string[];
  subject: string;
  difficulty: Difficulty;
  isCorrect?: boolean;
  userAnswer?: number;
  userTimeTaken?: number;
}

export interface QuestionData {
  questions: Question[];
}

export interface Count {
  count: number;
}

export interface QuestionsState {
  questionData: QuestionData | null;
  loading: boolean;
  genStep: number;
  genProgress: number;
  error: string | null;
  generateAIQuestions: (payload: GenQPayload) => Promise<void>;
  reset: () => void;
}
