import { createContext, useCallback, useState, type FC } from "react";
import type {
  ExamResult,
  LeaderboardResult,
  ProviderProps,
  StartExamContextType,
  StartExamPayload,
  UpdateExamPayload,
} from "../types";
import { examService } from "../services/exam.service";

const ExamContext = createContext<StartExamContextType | undefined>(undefined);

export const ExamProvider: FC<ProviderProps> = ({ children }) => {
  const [examResult, setExamResult] = useState<ExamResult | null>(null);
  const [recentExams, setRecentExams] = useState<ExamResult[]>([]);
  const [leaderBoards, setLeaderBoards] = useState<LeaderboardResult | null>(
    null
  );

  const startExam = async (payload: StartExamPayload) => {
    const response = await examService.stratExam(payload);
    if (response.success) {
      setExamResult(response.data);
    }
  };

  const checkEligibility = async (query: string) => {
    return await examService.checkEligibility(query);
  }

  const updateExam = async (payload: UpdateExamPayload, examId: string) => {
    const response = await examService.updateExam(payload, examId);
    if (response.success) {
      setExamResult(response.data);
    }
  };

  const submitExam = async (payload: UpdateExamPayload, examId: string) => {
    const response = await examService.submitExam(payload, examId);
    if (response.success) {
      setExamResult(response.data);
    }
  };

  const recentExam = useCallback(async () => {
    const response = await examService.recentExam();
    if (response.data) {
      setRecentExams(response.data);
    }
  }, []);

  const getLeaderBoard = useCallback(async (exam: string) => {
    const response = await examService.getLeaderBoard(exam);
    if (response.data) {
      setLeaderBoards(response.data);
    }
  }, []);

  const getResultById = useCallback(async (examId: string) => {
    setExamResult(null);
    const response = await examService.getResultById(examId);
    if (response.success) {
      setExamResult(response.data);
    }
  }, []);

  const value: StartExamContextType = {
    recentExams,
    examResult,
    leaderBoards,
    startExam,
    updateExam,
    submitExam,
    recentExam,
    getLeaderBoard,
    getResultById,
    checkEligibility,
  };

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
};

export default ExamContext;
