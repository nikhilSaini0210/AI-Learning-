export const BATCH_SIZE = 20;

export const makeCacheKey = (
  examId: string,
  subjectId?: string,
  topicId?: string,
) => `flashcards:${examId}:${subjectId ?? 'all'}:${topicId ?? 'all'}`;

export const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

export const progressPct = (done: number, total: number, cap: number) =>
  Math.min(cap, Math.round((done / total) * 100));
