import { ReactNode } from 'react';
import { AppColors } from '../../constants';

import {
  CalendarIcon,
  ClipBoardIcon,
  EmptyIcon,
  FlashCardIcon,
  LightBoltIcon,
  TargetIcon,
  TrophyIcon,
} from '../../assets/icons';
import { CompRow, PlanCode } from './constants';
import { rs } from '../../utils';
import { Plans } from '../../api';

export const getPlanMeta = (
  Colors: AppColors,
  plan: Plans,
): Record<
  PlanCode,
  {
    tagline: string;
    accent: string[];
    accentSolid: string;
    features: { icon: ReactNode; text: string }[];
  }
> => ({
  FREE: {
    tagline: 'Get started for free',
    accent: Colors.gradientFree,
    accentSolid: Colors.freeBg,
    features: [
      {
        icon: <TrophyIcon s={rs.font(16)} c={Colors.gold} />,
        text: `${plan?.examsTotal ?? '5'} AI-generated exams total`,
      },
      {
        icon: <FlashCardIcon s={rs.font(16)} c={Colors.flashCard} />,
        text: `${plan?.flashCardsPerWeek ?? 50} AI flash cards per week`,
      },
      {
        icon: <ClipBoardIcon s={rs.font(16)} c={Colors.mock} />,
        text: `${plan?.mockTestsTotal ?? 5} mock tests total`,
      },
      {
        icon: <TargetIcon s={rs.font(16)} />,
        text: `Single question format (${
          plan?.questionFormats.length > 0 ? plan.questionFormats.join(', ') : '40'
        } marks)`,
      },
    ],
  },
  TRY: {
    tagline: 'Perfect for focused prep',
    accent: Colors.gradientTry,
    accentSolid: Colors.tryBg,
    features: [
      {
        icon: <TrophyIcon s={rs.font(16)} c={Colors.gold} />,
        text: `${
          plan?.examsPerMonth && plan?.durationMonths
            ? plan.examsPerMonth * plan.durationMonths
            : 20
        } AI-generated exams (${plan?.examsPerMonth ?? 5}/month)`,
      },
      {
        icon: <FlashCardIcon s={rs.font(16)} c={Colors.flashCard} />,
        text: `${plan?.flashCardsPerWeek ?? 100} AI flash cards per week`,
      },
      {
        icon: <ClipBoardIcon s={rs.font(16)} c={Colors.mock} />,
        text: `${
          plan?.mockTestsPerMonth && plan?.durationMonths
            ? plan.mockTestsPerMonth * plan.durationMonths
            : 40
        } mock tests (${plan?.mockTestsPerMonth ?? 10}/month)`,
      },
      {
        icon: <CalendarIcon s={rs.font(16)} />,
        text: `${plan?.durationMonths ?? 4} months full access`,
      },
      {
        icon: <TargetIcon s={rs.font(16)} />,
        text: `Question format: ${
          plan?.questionFormats.length > 0 ? plan.questionFormats.join(', ') : '40'
        } marks`,
      },
    ],
  },
  PRO: {
    tagline: 'The ultimate exam companion',
    accent: Colors.gradientPro,
    accentSolid: Colors.proBg,
    features: [
      {
        icon: <TrophyIcon s={rs.font(16)} c={Colors.gold} />,
        text: `${
          plan?.examsPerMonth && plan?.durationMonths
            ? plan.examsPerMonth * plan.durationMonths
            : 120
        } AI-generated exams (${plan?.examsPerMonth ?? 10}/month)`,
      },
      {
        icon: <FlashCardIcon s={rs.font(16)} c={Colors.flashCard} />,
        text: `${plan?.flashCardsPerWeek ?? 200} AI flash cards per week`,
      },
      {
        icon: <ClipBoardIcon s={rs.font(16)} c={Colors.mock} />,
        text: `${
          plan?.mockTestsPerMonth && plan?.durationMonths
            ? plan.mockTestsPerMonth * plan.durationMonths
            : 240
        } mock tests (${plan?.mockTestsPerMonth ?? 20}/month)`,
      },
      {
        icon: <CalendarIcon s={rs.font(16)} />,
        text: `${plan?.durationMonths ?? 12} months full access`,
      },
      {
        icon: <TargetIcon s={rs.font(16)} />,
        text: `All formats: ${
          plan?.questionFormats.length > 0
            ? plan.questionFormats.join(', ')
            : '25, 40 & 60'
        } marks`,
      },
      {
        icon: <LightBoltIcon s={rs.font(16)} c={Colors.gold} />,
        text: 'Priority AI generation queue',
      },
    ],
  },
});

export const getComparisonTable = (
  Colors: AppColors,
  plans: Plans[],
): CompRow[] => [
  {
    icon: <TargetIcon s={rs.font(14)} />,
    label: 'AI Exams / month',
    free: '—',
    tryP: String(plans.find(p => p.code === 'TRY')?.examsPerMonth ?? '5'),
    pro: String(plans.find(p => p.code === 'PRO')?.examsPerMonth ?? '10'),
  },
  {
    icon: <EmptyIcon s={rs.font(14)} />,
    label: 'Total AI Exams',
    free: String(plans.find(p => p.code === 'FREE')?.examsTotal ?? '5'),
    tryP: String(
      (plans.find(p => p.code === 'TRY')?.examsPerMonth ?? 5) *
        (plans.find(p => p.code === 'TRY')?.durationMonths ?? 4),
    ),
    pro: String(
      (plans.find(p => p.code === 'PRO')?.examsPerMonth ?? 10) *
        (plans.find(p => p.code === 'PRO')?.durationMonths ?? 12),
    ),
  },
  {
    icon: <ClipBoardIcon s={rs.font(14)} c={Colors.mock} />,
    label: 'Mock Tests / month',
    free: '—',
    tryP: String(plans.find(p => p.code === 'TRY')?.mockTestsPerMonth ?? '10'),
    pro: String(plans.find(p => p.code === 'PRO')?.mockTestsPerMonth ?? '20'),
  },
  {
    icon: <EmptyIcon s={rs.font(14)} />,
    label: 'Total Mock Tests',
    free: String(plans.find(p => p.code === 'FREE')?.mockTestsTotal ?? '5'),
    tryP: String(
      (plans.find(p => p.code === 'TRY')?.mockTestsPerMonth ?? 10) *
        (plans.find(p => p.code === 'TRY')?.durationMonths ?? 4),
    ),
    pro: String(
      (plans.find(p => p.code === 'PRO')?.mockTestsPerMonth ?? 20) *
        (plans.find(p => p.code === 'PRO')?.durationMonths ?? 12),
    ),
  },
  {
    icon: <FlashCardIcon s={rs.font(14)} c={Colors.flashCard} />,
    label: 'Flash Cards / week',
    free: String(plans.find(p => p.code === 'FREE')?.flashCardsPerWeek ?? '50'),
    tryP: String(plans.find(p => p.code === 'TRY')?.flashCardsPerWeek ?? '100'),
    pro: String(plans.find(p => p.code === 'PRO')?.flashCardsPerWeek ?? '200'),
  },
  {
    icon: <TargetIcon s={rs.font(14)} />,
    label: 'Question Formats',
    free: `${
      (plans.find(p => p.code === 'FREE')?.questionFormats ?? [])?.length > 0
        ? plans.find(p => p.code === 'FREE')?.questionFormats.length
        : '1'
    } format`,
    tryP: `${
      (plans.find(p => p.code === 'TRY')?.questionFormats ?? [])?.length > 0
        ? plans.find(p => p.code === 'TRY')?.questionFormats.length
        : '40'
    } format`,
    pro: `${
      (plans.find(p => p.code === 'PRO')?.questionFormats ?? [])?.length > 0
        ? plans.find(p => p.code === 'PRO')?.questionFormats.length
        : '25, 40 & 60'
    } formats`,
  },
  {
    icon: <CalendarIcon s={rs.font(14)} />,
    label: 'Duration',
    free: 'Forever',
    tryP: `${plans.find(p => p.code === 'TRY')?.durationMonths ?? 4} months`,
    pro: `${plans.find(p => p.code === 'PRO')?.durationMonths ?? 12} months`,
  },
  {
    icon: <LightBoltIcon s={rs.font(14)} c={Colors.gold} />,
    label: 'AI Priority Queue',
    free: '✕',
    tryP: '✕',
    pro: '✓',
  },
];
