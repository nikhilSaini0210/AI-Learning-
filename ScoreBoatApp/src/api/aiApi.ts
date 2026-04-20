import { Count, Question } from '../hooks';
import api from './axiosInstance';
import { ApiResponse, GenFcPayload, GenQPayload } from './interface';



export const aiApi = {
  generateQuestions: async (d: GenQPayload) => {
    const r = await api.post<ApiResponse<Question[], Count>>(
      '/generate/questions',
      d,
    );
    return r;
  },

  generateFlashcards: async (d: GenFcPayload) => {
    const r = await api.post<ApiResponse>('/generate/flashcards', d);
    return r;
  },
};
