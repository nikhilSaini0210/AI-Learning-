import type { AIFlashcardPayload, AIQuestionPayload } from "../types";
import { axiosInstance } from "../utils/axios.config";

class AIService {
  async generateAIQuestions(payload: AIQuestionPayload) {
    const repsonse = await axiosInstance.post("/generate/questions", payload);

    return repsonse.data;
  }

  async generateAIFlashcards(payload: AIFlashcardPayload) {
    const repsonse = await axiosInstance.post("/generate/flashcards", payload);

    return repsonse.data;
  }
}

export const aiService = new AIService();
