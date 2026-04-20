import type {
  ApiResponse,
  StartExamPayload,
  UpdateExamPayload,
} from "../types";
import { axiosInstance } from "../utils/axios.config";

class ExamService {
  async stratExam(payload: StartExamPayload) {
    const repsonse = await axiosInstance.post("/exam/start", payload);

    return repsonse.data;
  }

  async checkEligibility(
    mode: string,
  ): Promise<ApiResponse<{ eligible: boolean; reason?: string }>> {
    const repsonse = await axiosInstance.get("/exam/check-eligibility", {
      params: { mode },
    });

    return repsonse.data;
  }

  async updateExam(payload: UpdateExamPayload, examId: string) {
    const repsonse = await axiosInstance.put(
      `/exam/${examId}/attempt`,
      payload,
    );

    return repsonse.data;
  }

  async submitExam(payload: UpdateExamPayload, examId: string) {
    const repsonse = await axiosInstance.put(`/exam/${examId}/submit`, payload);

    return repsonse.data;
  }

  async recentExam(limit = 5) {
    const repsonse = await axiosInstance.get(`/exam/recent?limit=${limit}`);

    return repsonse.data;
  }

  async getLeaderBoard(exam: string) {
    const repsonse = await axiosInstance.get(`/exam/leaderboard?exam=${exam}`);

    return repsonse.data;
  }

  async getResultById(examId: string) {
    const repsonse = await axiosInstance.get(`/exam/${examId}`);

    return repsonse.data;
  }
}

export const examService = new ExamService();
