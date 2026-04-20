import { useCallback, useEffect, useState, type FC } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Header from "../../components/ui/Header";
import Button from "../../components/ui/Button";
import ScoreCard from "../../components/QuizResult/ScoreCard";
import TimeCard from "../../components/QuizResult/TimeCard";
import ScoreDistribution from "../../components/QuizResult/ScoreDistribution";
import RecentPerformace, {
  type PerformanceItem,
} from "../../components/QuizResult/RecentPerformace";
import { useExam } from "../../hooks/useExam";
import type { QuizType } from "../../types";
import Loader from "../../components/Loader/Loader";
import { ApiError } from "../../utils/ApiError";
import Alert from "../../components/ui/Alert";

const QuizResults: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { examId, testResult } = location.state ?? {};
  const [searchParams] = useSearchParams();
  const course = searchParams.get("course") ?? "";
  const mode = (searchParams.get("mode") as QuizType) || "";
  const exam = searchParams.get("exam") ?? "";
  const subject = searchParams.get("subject") ?? "";
  const { getResultById, examResult } = useExam();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const finalResult = testResult || examResult;

  const topic = exam + " - " + subject;

  const performanceData: PerformanceItem[] = [
    { score: 89, value: 4 },
    { score: 82, value: 5 },
    { score: 77, value: 6 },
    { score: 52, value: 11 },
  ];

  const onTryAgain = () => {
    navigate(
      `/test-instructions?course=${encodeURIComponent(
        course
      )}&exam=${encodeURIComponent(exam)}&subject=${encodeURIComponent(
        subject
      )}&mode=${encodeURIComponent(mode)}`,
      { replace: true }
    );
  };

  const fetchResult = useCallback(
    async (eId: string) => {
      setError("");
      setIsLoading(true);
      try {
        await getResultById(eId);
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setError(error.message);
        } else {
          setError("Unable to fetch result. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    },
    [getResultById]
  );

  useEffect(() => {
    if (!testResult && examId) {
      fetchResult(examId);
    } else {
      setError("");
      setIsLoading(false);
    }
  }, [examId, fetchResult, testResult]);

  return (
    <div className="min-h-[calc(100vh-8rem)] px-5 sm:px-6 md:px-8">
      <div className="mx-auto max-w-6xl py-4 sm:py-6 pb-8">
        <Header title="Quiz Results" subtitle={`Topic: ${topic ?? ""}`} />

        {error && (
          <div className="my-10">
            <Alert message={error} type="error" />
          </div>
        )}

        {isLoading ? (
          <Loader />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 mb-6 sm:mb-8">
              {finalResult && (
                <>
                  <ScoreCard
                    score={finalResult?.scorePercentage}
                    totalQuestions={finalResult.totalQuestions}
                    correctCount={finalResult.correct}
                  />
                  <TimeCard
                    timeTaken={finalResult.timeTaken}
                    totalQuestions={finalResult.totalQuestions}
                  />
                </>
              )}
            </div>

            {finalResult && (
              <div className="mb-6 sm:mb-8">
                <ScoreDistribution
                  correctCount={finalResult.correct}
                  incorrectCount={finalResult.incorrect}
                  totalQuestions={finalResult.totalQuestions}
                />
              </div>
            )}

            <div className="mb-8">
              <RecentPerformace performanceData={performanceData} />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4">
              <Button
                onClick={() => navigate("/dashboard", { replace: true })}
                className="
              w-full sm:w-auto
              px-6 sm:px-8 py-3
              rounded-lg font-medium transition-all
              bg-slate-900 text-white hover:bg-slate-800
              dark:bg-white dark:text-slate-900 dark:hover:bg-gray-100
            "
              >
                Back to Dashboard
              </Button>

              <Button
                onClick={onTryAgain}
                className="
              w-full sm:w-auto
              px-6 sm:px-8 py-3
              rounded-lg font-medium transition-all
              bg-white text-slate-900 hover:bg-gray-100 shadow-md
              dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600 dark:shadow-none
            "
              >
                Try Again
              </Button>

              <Button
                onClick={() => navigate("/leaderboard", { replace: true })}
                className="
              w-full sm:w-auto
              px-6 sm:px-8 py-3
              rounded-lg font-medium transition-all
              bg-white text-slate-900 hover:bg-gray-100 shadow-md
              dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600 dark:shadow-none
            "
              >
                View Leaderboard
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default QuizResults;
