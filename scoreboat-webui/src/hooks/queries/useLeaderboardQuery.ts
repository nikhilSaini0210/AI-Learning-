import { useQuery } from "@tanstack/react-query";
import { examService } from "../../services/exam.service";

export const useLeaderboardQuery = (examId: string) =>
  useQuery({
    queryKey: ["leaderboard", examId],
    queryFn: () => examService.getLeaderBoard(examId),
    staleTime: 2 * 60 * 1000, // 2 min — matches backend cache TTL
    enabled: !!examId,
  });
