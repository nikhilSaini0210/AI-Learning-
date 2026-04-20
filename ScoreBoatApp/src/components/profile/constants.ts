import { ReactNode } from 'react';
import { rs } from '../../utils';

export const AVATAR_SIZE = rs.scale(84);

export type PlanCode = 'FREE' | 'TRY' | 'PRO';

export interface Plan {
  _id: string;
  code: PlanCode;
  name: string;
  price: number;
  flashCardsPerWeek: number;
  mockTestsPerMonth: number;
  examsPerMonth: number;
  durationMonths: number;
  totalMockTests: number;
  totalExams: number;
  questionFormats: number[];
  isActive: boolean;
}

export interface CompRow {
  icon: ReactNode;
  label: string;
  free: string;
  tryP: string;
  pro: string;
}
