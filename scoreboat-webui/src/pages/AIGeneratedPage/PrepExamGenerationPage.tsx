import { useCallback, useEffect, useState, type FC } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type {
  AIFlashcardPayload,
  AIQuestionPayload,
  QuizType,
} from "../../types";
import ExamLoading from "../../components/Loader/ExamLoading";
import QuizInterface from "../../components/QuizInterface/QuizInterface";
import BackButton from "../../components/ui/BackButton";
import { useAI } from "../../hooks/useAI";
import EmptyState from "../../components/ui/EmptyState";
import { config } from "../../config";
import { questionsLoadingSteps } from "../../utils/sda";
import { useBookmark } from "../../hooks/useBookmark";
import { storageService } from "../../services/storage.service";
import { useExam } from "../../hooks/useExam";
import { getErrorText } from "../../utils/errorUtils";
import { ApiError } from "../../utils/ApiError";
import ErrorState from "../../components/ui/ErrorState";
import { useAuth } from "../../hooks/useAuth";
import FlashCardModal from "../../components/FlashCards/FlashCardModal";

const PrepExamGenerationPage: FC = () => {
  const [searchParams] = useSearchParams();
  const {
    loading: isLoading,
    questionData,
    flashcardLoading,
    generateAIFlashcards,
    generateAIQUestions,
    flashcards,
    error,
  } = useAI();
  const { getMe } = useAuth();
  const { checkEligibility } = useExam();
  const { getAllBookmarks, loading: bookmarkLoading } = useBookmark();
  const location = useLocation();
  const navigate = useNavigate();
  const totalQuestions = location.state?.totalQuestions ?? 0;
  const mode = (searchParams.get("mode") as QuizType) || "prep_test";
  const course = searchParams.get("course") ?? "";
  const exam = searchParams.get("exam") ?? "";
  const subject = searchParams.get("subject") ?? "";
  const [onceFlashcardShow, setOnceFlashCardShow] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [showFlashCards, setShowFlashcards] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [selectedAnswer, setSelectedAnswer] = useState<number>(-1);
  const [startTime] = useState<number>(() => Date.now());

  const handleBack = () => {
    storageService.removeItemFromStorage("ai_questions");

    navigate(
      `/mode-selection?course=${encodeURIComponent(
        course,
      )}&exam=${encodeURIComponent(
        exam,
      )}&subject=${encodeURIComponent(subject)}`,
      { replace: true },
    );
  };

  const handleSelectAnswer = (index: number) => {
    setSelectedAnswer(index);
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion]: index,
    }));
  };

  const handleNext = () => {
    if (
      questionData?.questions &&
      currentQuestion < questionData.questions.length - 1
    ) {
      const nextIndex = currentQuestion + 1;
      setCurrentQuestion(nextIndex);
      setSelectedAnswer(answers[nextIndex] ?? -1);

      if (
        nextIndex % 3 === 0 &&
        questionData.questions.length < totalQuestions
      ) {
        const topic = `${exam} ${subject}`;
        const remaining = totalQuestions - questionData.questions.length;

        const payload: AIQuestionPayload = {
          exam,
          subject: subject,
          topic: topic.trim(),
          batchSize: Math.min(config.apiKeyCongig.batchSize, remaining),
          isNewContext: false,
        };

        generateAIQUestions(payload);
      }
    }
  };

  const calculateCorrectAnswers = () => {
    if (!questionData) return 0;

    return questionData.questions.reduce((count, question, index) => {
      return answers[index] === question.correctAnswer ? count + 1 : count;
    }, 0);
  };

  const getTotalTimeInSeconds = () => {
    const endTime = Date.now();
    return Math.floor((endTime - startTime) / 1000);
  };

  const calculateScorePercentage = (correct: number, total: number) => {
    if (!total) return 0;
    return Math.round((correct / total) * 100);
  };

  const handleSubmit = () => {
    const correct = calculateCorrectAnswers();
    const timeTaken = getTotalTimeInSeconds();
    const scorePercentage = calculateScorePercentage(correct, totalQuestions);

    storageService.removeItemFromStorage("ai_questions");

    const testResult = {
      topic: `${exam} - ${subject}`,
      timeTaken,
      totalQuestions,
      correct,
      incorrect: totalQuestions - correct,
      scorePercentage,
    };

    navigate(
      `/results?course=${course}&exam=${exam}&subject=${subject}&mode=${mode}`,
      {
        replace: true,
        state: {
          testResult: testResult,
        },
      },
    );
  };

  const handleCheckEligibility = async (normalizedMode: string) => {
    try {
      setIsRedirecting(true);
      const response = await checkEligibility(normalizedMode);
      if (response?.success && response?.data?.eligible) {
        if (!onceFlashcardShow && exam && subject) {
          const payload: AIFlashcardPayload = {
            exam,
            subject: subject,
            topic: `${exam} ${subject}`.trim(),
            batchSize: 20,
            isNewContext: true,
            isSave: false,
          };

          await generateAIFlashcards(payload);
          setOnceFlashCardShow(true);
        }
      } else {
        if (response?.data?.reason) {
          const errMsg = getErrorText(response?.data?.reason);
          setErrMsg(errMsg);
        } else {
          setErrMsg("Something went wrong. Please try again.");
        }
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setErrMsg(error?.message ?? "Something went wrong. Please try again.");
        return;
      }
      setErrMsg("Something went wrong. Please try again.");
    } finally {
      setIsRedirecting(false);
    }
  };

  const handleFlashcards = async () => {
    await handleCheckEligibility("flashcards");
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      const prevIndex = currentQuestion - 1;
      setCurrentQuestion(prevIndex);
      setSelectedAnswer(answers[prevIndex] ?? -1);
    }
  };

  const handleRetry = useCallback(async () => {
    const topic = `${exam} ${subject}`;
    const payload: AIQuestionPayload = {
      exam: exam,
      subject: subject,
      topic: topic.trim(),
      batchSize: config.apiKeyCongig.batchSize,
      isNewContext: true,
      isSave: true,
    };
    await generateAIQUestions(payload);
    await getMe();
  }, [exam, generateAIQUestions, getMe, subject]);

  const progressPercentage = ((currentQuestion + 1) / totalQuestions) * 100;

  useEffect(() => {
    getAllBookmarks();
  }, [getAllBookmarks]);

  useEffect(() => {
    const handlePageHide = () => {
      const data = localStorage.getItem("ai_questions");
      if (data) {
        sessionStorage.setItem("ai_questions_backup", data);
      }
      localStorage.removeItem("ai_questions");
    };

    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, []);

  useEffect(() => {
    return () => {
      sessionStorage.removeItem("ai_questions_backup");
      localStorage.removeItem("ai_questions");
    };
  }, []);

  return (
    <>
      <div className="min-h-[calc(100vh-8rem)]">
        {isLoading || bookmarkLoading ? (
          <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
            <ExamLoading flashcardsSteps={questionsLoadingSteps} />
          </div>
        ) : (
          <div className="max-w-5xl mx-auto mt-4">
            <BackButton onClick={handleBack} title="Back to Select Mode" />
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
              <QuizInterface
                typeQuiz={mode}
                progressPercentage={progressPercentage}
                currentQuestion={currentQuestion}
                questionsLength={totalQuestions}
                questions={questionData?.questions ?? []}
                handleSelectAnswer={handleSelectAnswer}
                selectedAnswer={selectedAnswer}
                handleQuestions={
                  currentQuestion === totalQuestions - 1
                    ? handleSubmit
                    : handleNext
                }
                handlePrevious={handlePrevious}
                handleFlashcards={() => {
                  setShowFlashcards(true);
                  handleFlashcards();
                }}
                isRedirecting={isRedirecting}
              />
            ) : (
              <EmptyState />
            )}
          </div>
        )}
      </div>
      <FlashCardModal
        flashcards={flashcards ?? []}
        isOpen={showFlashCards}
        onClose={() => setShowFlashcards(false)}
        gotoEnd={() => setShowFlashcards(false)}
        isLoading={flashcardLoading}
        error={errMsg}
        onRetry={handleFlashcards}
      />
    </>
  );
};

export default PrepExamGenerationPage;
