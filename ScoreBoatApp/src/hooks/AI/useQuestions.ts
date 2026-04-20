import { create } from 'zustand';
import { Question, QuestionData, QuestionsState } from './interface';
import { aiApi, GenQPayload } from '../../api';
import { getApiError } from '../../utils';
import { delay, progressPct } from './constant';

export const useQuestions = create<QuestionsState>()((set, get) => ({
  questionData: null,
  loading: false,
  error: null,
  genStep: 0,
  genProgress: 0,

  reset: () =>
    set({
      questionData: null,
      loading: false,
      error: null,
      genStep: 0,
      genProgress: 0,
    }),

  generateAIQuestions: async (payload: GenQPayload) => {
    if (payload.isNewContext) {
      set({ loading: true, error: null, questionData: null });

      await delay(600);
      set({ genStep: 1, genProgress: 30 });

      await delay(500);
      set({ genStep: 2, genProgress: 55 });
    }

    try {
      const response = await aiApi.generateQuestions(payload);

      console.log(response.data);

      if (response.data.success) {
        const newQuestions: Question[] = response.data.data ?? [];
        if (payload.isNewContext) {
          const pct = progressPct(newQuestions.length, payload.batchSize, 99);
          set({ genStep: 3, genProgress: pct });
        }

        set(state => {
          const merged: QuestionData = {
            questions: [
              ...(state.questionData?.questions ?? []),
              ...newQuestions,
            ],
          };
          return { questionData: merged };
        });

        const remaining =
          payload.batchSize - ((response.data?.count as number) ?? 0);
        if (remaining > 0) {
          await get().generateAIQuestions({
            ...payload,
            isNewContext: false,
            batchSize: remaining,
          });
        }
      }
    } catch (error) {
      if (payload.isNewContext) {
        const errCon = getApiError(error);
        const message = errCon
          ? errCon.userMessage || 'Failed to generate questions'
          : 'Failed to generate questions';
        set({ error: message });
      }
    } finally {
      set({ loading: false });
    }
  },
}));
