import { Mode } from '../../api';

export interface TestLength {
  label: string;
  questions: number;
  duration: string;
}

export interface ExamStartConfig {
  mode: Mode;
  examTitle: string;
  subject: string;
  questions: number;
}
