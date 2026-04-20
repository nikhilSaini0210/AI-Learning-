import { Difficulty, Mode } from '../../api';

export interface ModeConfig {
  title: string;
  subtitle: string;
  icon: string;
  accent: string;
  accentLight: string;
  instructions: { icon: string; text: string }[];
  badge: string;
  badgeBg: string;
}

export interface MockQuestion {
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

export interface MockFlashCard {
  topic: string;
  heading: string;
  concept: string;
  difficulty: Difficulty;
  keywords: string[];
  subject: string;
}

export type AnswerState = {
  selected: number | null;
  revealed: boolean;
};

export interface ExamQuestion {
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

export interface ExamResult {
  _id: string;
  attemptedQuestions: number;
  correct: number;
  exam: string;
  incorrect: number;
  mode: Mode;
  scorePercentage: number;
  subject: string;
  timeTaken: number;
  totalQuestions: number;
  questions: ExamQuestion[];
}

export interface BookMark {
  _id: string;
  currentKeyId: string | null;
}
