import { ExamStartConfig } from '../../components/start-exam-flow';


export const cacheKey = (cfg: ExamStartConfig) =>
  `mock:${cfg.examTitle}:${cfg.subject}:${cfg.questions}`;

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const generateKeyId = (key: number, type: 'flashcard' | 'question') => {
  return `key_${key}_${type}`;
};
