import { useCallback, useEffect, useRef, useState, type FC } from "react";
import ExamLoading from "../../components/Loader/ExamLoading";
import QuizInterface from "../../components/QuizInterface/QuizInterface";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type {
  AIQuestionPayload,
  QuizType,
  UpdateExamPayload,
} from "../../types";
import { useAI } from "../../hooks/useAI";
import Alert from "../../components/ui/Alert";
import EmptyState from "../../components/ui/EmptyState";
import { config } from "../../config";
import { useExam } from "../../hooks/useExam";
import { questionsLoadingSteps } from "../../utils/sda";
import { ApiError } from "../../utils/ApiError";
import { useBookmark } from "../../hooks/useBookmark";
import ExitModal from "../../components/QuizInterface/ExitModal";
import ErrorState from "../../components/ui/ErrorState";
import { useAuth } from "../../hooks/useAuth";

const ExamGenerationPage: FC = () => {
  const navigate = useNavigate();
  const { examResult, updateExam, submitExam } = useExam();
  const { getAllBookmarks } = useBookmark();
  const { getMe } = useAuth();
  const location = useLocation();
  const totalQuestions = location.state?.totalQuestions ?? 0;
  const {
    loading: isLoading,
    questionData,
    error,
    generateAIQUestions,
  } = useAI();
  const [searchParams] = useSearchParams();
  const course = searchParams.get("course") ?? "";
  const mode = (searchParams.get("mode") as QuizType) || "";
  const exam = searchParams.get("exam") ?? "";
  const subject = searchParams.get("subject") ?? "";

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(totalQuestions * 60);
  const [nextLoading, setNextLoading] = useState(false);
  const [nextError, setNextError] = useState("");
  const [sbtError, setSbtError] = useState("");
  const [showWarning, setShowWarning] = useState(false);
  const hasSubmitted = useRef(false);
  const isExamActive = useRef(true);
  const questionStartTime = useRef(Date.now());
  const [showExitModal, setShowExitModal] = useState(false);
  const pendingNavigation = useRef<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const onNextQuestion = async () => {
    if (
      questionData?.questions &&
      currentQuestion < questionData.questions.length - 1
    ) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      if (currentQuestion < totalQuestions && (currentQuestion + 1) % 3 === 0) {
        if (questionData.questions.length === totalQuestions) {
          return;
        }
        const topic = exam + " " + subject;
        const nxtBatch = totalQuestions - questionData.questions.length;
        const payload: AIQuestionPayload = {
          exam: exam || "",
          subject: subject,
          topic: topic.trim(),
          batchSize: Math.min(config.apiKeyCongig.batchSize, nxtBatch),
          isNewContext: false,
        };
        await generateAIQUestions(payload);
      }
    }
  };

  const createPayload = useCallback(() => {
    if (examResult && questionData) {
      const timeTaken = Math.floor(
        (Date.now() - questionStartTime.current) / 1000,
      );

      const payload: UpdateExamPayload = {
        question: questionData?.questions[currentQuestion],
        userAnswer: selectedAnswer,
        userTimeTaken: timeTaken,
      };
      return payload;
    }

    return null;
  }, [currentQuestion, examResult, questionData, selectedAnswer]);

  const handleNext = async () => {
    const payload = createPayload();

    if (payload && examResult) {
      setNextLoading(true);
      setNextError("");
      try {
        await updateExam(payload, examResult._id);
        onNextQuestion();
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setNextError(error.message);
        } else {
          setNextError("Unable to get next question");
        }
      } finally {
        setNextLoading(false);
      }
    }
  };

  const handleSubmit = useCallback(async () => {
    if (mode === "prep_test") {
      return;
    }
    const payload = createPayload();
    setNextLoading(true);
    setSbtError("");
    if (examResult && payload) {
      try {
        isExamActive.current = false;
        await submitExam(payload, examResult._id);
        navigate(
          `/results?course=${course}&exam=${exam}&subject=${subject}&mode=${mode}`,
          {
            replace: true,
            state: {
              examId: examResult._id,
            },
          },
        );
      } catch (error: unknown) {
        isExamActive.current = true;
        if (error instanceof ApiError) {
          setSbtError(error.message);
        } else {
          setSbtError("Unable to submit question. Please try again.");
        }
      } finally {
        setNextLoading(false);
      }
    }
  }, [
    course,
    createPayload,
    exam,
    examResult,
    mode,
    navigate,
    subject,
    submitExam,
  ]);

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(null);
    }
  };

  const handleConfirmExit = async () => {
    isExamActive.current = false;
    setShowExitModal(false);
    if (pendingNavigation.current) {
      const url = pendingNavigation.current;
      pendingNavigation.current = null;
      window.location.href = url;
    } else {
      navigate(
        `/mode-selection?course=${encodeURIComponent(
          course,
        )}&exam=${encodeURIComponent(
          exam,
        )}&subject=${encodeURIComponent(subject)}`,
        { replace: true },
      );
    }
  };

  const handleCancelExit = () => {
    pendingNavigation.current = null;
    setShowExitModal(false);
  };

  const handleRetry = useCallback(async () => {
    const topic = `${exam} ${subject}`;
    const payload: AIQuestionPayload = {
      exam: exam,
      subject: subject,
      topic: topic.trim(),
      batchSize: config.apiKeyCongig.batchSize,
      isNewContext: true,
    };
    await generateAIQUestions(payload);
    await getMe();
  }, [exam, generateAIQUestions, getMe, subject]);

  const progressPercentage = ((currentQuestion + 1) / totalQuestions) * 100;

  useEffect(() => {
    if (timeRemaining === 30) {
      setShowWarning(true);
    }
  }, [timeRemaining]);

  useEffect(() => {
    if (timeRemaining === 0 && !hasSubmitted.current) {
      hasSubmitted.current = true;
      handleSubmit();
    }
  }, [handleSubmit, timeRemaining]);

  useEffect(() => {
    questionStartTime.current = Date.now();
  }, [currentQuestion]);

  useEffect(() => {
    const originalPush = window.history.pushState.bind(window.history);
    const originalReplace = window.history.replaceState.bind(window.history);

    window.history.pushState = function (state, title, url) {
      if (!isExamActive.current || url === window.location.href) {
        return originalPush(state, title, url);
      }
      pendingNavigation.current = url as string;
      setShowExitModal(true);
    };

    window.history.replaceState = function (state, title, url) {
      if (!isExamActive.current) {
        return originalReplace(state, title, url);
      }
      const next = new URL(url as string, window.location.origin);
      if (next.pathname === window.location.pathname) {
        return originalReplace(state, title, url);
      }
      pendingNavigation.current = url as string;
      setShowExitModal(true);
    };

    return () => {
      window.history.pushState = originalPush;
      window.history.replaceState = originalReplace;
    };
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isExamActive.current) return;
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    const handlePopState = () => {
      if (!isExamActive.current) return;
      setShowExitModal(true);
      window.history.pushState(null, "", window.location.href);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    getAllBookmarks();
  }, [getAllBookmarks]);

  return (
    <>
      <div className="min-h-[calc(100vh-8rem)]">
        {isLoading ? (
          <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
            <ExamLoading flashcardsSteps={questionsLoadingSteps} />
          </div>
        ) : (
          <div className="max-w-5xl mx-auto mt-4">
            {error ? (
              <ErrorState
                heading="Mock Test Generation Failed."
                message={
                  error ?? "Unable to fetch Mock Test. Please try again."
                }
                onRetry={handleRetry}
                fullHeight={true}
              />
            ) : questionData ? (
              <>
                {sbtError ||
                  (nextError && (
                    <div className="mb-10">
                      <Alert type="error" message={sbtError || nextError} />
                    </div>
                  ))}

                {showWarning && (
                  <Alert
                    type="warning"
                    message={`⚠️ Only ${timeRemaining} seconds remaining!`}
                  />
                )}

                <QuizInterface
                  typeQuiz={mode}
                  progressPercentage={progressPercentage}
                  timeRemaining={timeRemaining}
                  currentQuestion={currentQuestion}
                  questionsLength={totalQuestions}
                  questions={questionData?.questions ?? []}
                  handleSelectAnswer={(index) => setSelectedAnswer(index)}
                  selectedAnswer={selectedAnswer}
                  handleQuestions={
                    currentQuestion === totalQuestions - 1
                      ? handleSubmit
                      : handleNext
                  }
                  handlePrevious={handlePrevious}
                  nextLoading={nextLoading}
                />
              </>
            ) : (
              <EmptyState handleBack={() => navigate(-1)} />
            )}
          </div>
        )}
      </div>
      <ExitModal
        isOpen={showExitModal}
        onCancel={handleCancelExit}
        onPressed={handleConfirmExit}
      />
    </>
  );
};

export default ExamGenerationPage;
