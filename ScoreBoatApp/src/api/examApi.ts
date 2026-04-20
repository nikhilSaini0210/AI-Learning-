import api from './axiosInstance';
import {
  ApiResponse,
  AttemptPayload,
  LeaderboardData,
  LeaderboardParams,
  PageParams,
  RecentExam,
  StartExamPayload,
} from './interface';

export const examApi = {
  checkEligibility: async (mode: string) => {
    const r = await api.get<ApiResponse>('/exam/check-eligibility', {
      params: { mode },
    });
    return r;
  },

  startExam: async (d: StartExamPayload) => {
    const r = await api.post<ApiResponse<{ _id: string }>>('/exam/start', d);
    return r;
  },

  updateAttempt: async (id: string, d: AttemptPayload) => {
    const r = await api.put<ApiResponse>(`/exam/${id}/attempt`, d);
    return r;
  },

  submitExam: async (id: string, d: AttemptPayload) => {
    const r = await api.put<ApiResponse>(`/exam/${id}/submit`, d);
    return r;
  },

  getRecentResults: async (p?: PageParams) => {
    const r = await api.get<ApiResponse<RecentExam[], never>>('/exam/recent', {
      params: p,
    });
    return r;
  },

  getLeaderboard: async (p?: LeaderboardParams) => {
    const r = api.get<ApiResponse<LeaderboardData, never>>(
      '/exam/leaderboard',
      { params: p },
    );
    return r;
  },

  getResultById: async (id: string) => {
    const r = await api.get<ApiResponse>(`/exam/${id}`);
    return r;
  },
};
