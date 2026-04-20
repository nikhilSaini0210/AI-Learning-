import { useCallback, useState, type FC } from "react";
import BackButton from "../../components/ui/BackButton";
import { useNavigate, useSearchParams } from "react-router-dom";
import Button from "../../components/ui/Button";
import { getAssessmentByKey } from "../../utils/formatedValues";
import {
  assessmentConfigFree,
  assessmentConfigPro,
  assessmentConfigTry,
} from "../../utils/sda";
import type {
  AIQuestionPayload,
  AssessmentModes,
  InstructionSet,
  QuestionType,
  StartExamPayload,
} from "../../types";
import TestLengthSelector from "../../components/TestInstructions/TestLengthSelector";
import { config } from "../../config";
import { useAI } from "../../hooks/useAI";
import { useExam } from "../../hooks/useExam";
import Alert from "../../components/ui/Alert";
import { useAuth } from "../../hooks/useAuth";
import { ApiError } from "../../utils/ApiError";

const TestInstructionsPage: FC = () => {
  const navigate = useNavigate();
  const { clearQuestion, generateAIQUestions } = useAI();
  const { startExam } = useExam();
  const { getMe, userInfo } = useAuth();
  const subscription = userInfo?.subscription;
  const [searchParams] = useSearchParams();
  const questionFormats = subscription?.questionFormats ?? [];
  const middleQuestion =
    questionFormats.length === 1
      ? questionFormats[0]
      : questionFormats[Math.floor(questionFormats.length / 2)];

  const questionType: QuestionType =
    middleQuestion === 25 ? "short" : middleQuestion === 40 ? "medium" : "long";

  const [selectedLength, setSelectedLength] =
    useState<QuestionType>(questionType);
  const [startExamError, setStartExamError] = useState("");
  const [startExamLoading, setsStartExamLoading] = useState(false);

  const course = searchParams.get("course") || "";
  const exam = searchParams.get("exam") || "";
  const subject = searchParams.get("subject") || "";
  const mode = searchParams.get("mode") || "";

  const assessments: InstructionSet | null = getAssessmentByKey(
    mode as keyof AssessmentModes,
    userInfo?.user?.planType === "FREE"
      ? assessmentConfigFree
      : subscription?.planType === "PRO"
        ? assessmentConfigPro
        : assessmentConfigTry,
  );

  const getQuestionCount = () => {
    const count = assessments?.noOfQuestions.find(
      (q) => q.value === selectedLength,
    );
    return count?.questions ?? 40;
  };

  const handleBack = () => {
    navigate(-1);
  };

  const generateStartQuestions = useCallback(
    async (topic: string, isSave: boolean) => {
      clearQuestion();
      const payload: AIQuestionPayload = {
        exam: exam,
        subject: subject,
        topic: topic.trim(),
        batchSize: config.apiKeyCongig.batchSize,
        isNewContext: true,
        isSave,
      };
      await generateAIQUestions(payload);
    },
    [clearQuestion, exam, generateAIQUestions, subject],
  );

  const handleStartExam = async (topic: string, questionCount: number) => {
    const payload: StartExamPayload = {
      exam,
      subject: subject,
      topic,
      totalQuestions: questionCount,
      mode: mode,
    };
    setStartExamError("");
    setsStartExamLoading(true);
    try {
      await startExam(payload);
      navigate(
        `/test-exam?course=${course}&exam=${exam}&subject=${subject}&mode=${mode}&difficulty=${selectedLength}`,
        {
          replace: true,
          state: {
            totalQuestions: questionCount,
          },
        },
      );
      await generateStartQuestions(topic, false);
      await getMe();
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        const errMsg = error.message;
        setStartExamError(errMsg);
      } else {
        setStartExamError("Unable to start exam. Please try again later.");
      }
    } finally {
      setsStartExamLoading(false);
    }
  };

  const handleTakeExam = (topic: string, questionCount: number) => {
    handleStartExam(topic, questionCount);
  };

  const handlePrepExam = async (topic: string, questionCount: number) => {
    const payload: StartExamPayload = {
      exam,
      subject: subject,
      topic,
      totalQuestions: questionCount,
      mode: mode,
    };
    setStartExamError("");
    setsStartExamLoading(true);
    try {
      await startExam(payload);
      navigate(
        `/prep-test?course=${course}&exam=${exam}&subject=${subject}&mode=${mode}&difficulty=${selectedLength}`,
        {
          replace: true,
          state: {
            totalQuestions: questionCount,
          },
        },
      );
      await generateStartQuestions(topic, true);
      await getMe();
    } catch (error) {
      if (error instanceof ApiError) {
        const errMsg = error.message;
        setStartExamError(errMsg);
      } else {
        setStartExamError("Unable to start exam. Please try again later.");
      }
    } finally {
      setsStartExamLoading(false);
    }
  };

  const handleStartTest = async () => {
    const questionCount = getQuestionCount();
    const topic = exam + " " + subject;
    if (mode === "take_exam") {
      handleTakeExam(topic, questionCount);
    } else {
      handlePrepExam(topic, questionCount);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)]">
      <div className="max-w-205 mx-auto py-8 sm:py-12 -mt-2">
        <BackButton onClick={handleBack} title="Back to Select Mode" />

        <div aria-live="polite">
          {startExamError && (
            <div className="mb-4">
              <Alert type="error" message={startExamError} />
            </div>
          )}
        </div>
        <div className="bg-white dark:bg-[#131313] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-8 md:p-8">
          <div className="mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {assessments?.instructionType}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              {exam} - {subject}
            </p>
          </div>

          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Instructions:
            </h2>
            <ul className="space-y-3">
              {assessments?.instructions.map((instruction, index) => (
                <li key={index} className="flex items-start gap-3 mb-1">
                  <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-500 mt-2.5" />
                  <span className="text-sm sm:text-base text-gray-700 dark:text-gray-300">
                    {instruction}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Select Test Length:
            </h2>
            <TestLengthSelector
              options={assessments?.noOfQuestions ?? []}
              selected={selectedLength}
              onChange={setSelectedLength}
            />
          </div>
          <Button
            onClick={handleStartTest}
            fullWidth
            size="lg"
            disabled={startExamLoading}
            className="text-base py-2 sm:py-3 rounded-full sm:text-lg font-semibold
             text-white bg-blue-600 hover:bg-blue-700
             disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {startExamLoading ? (
              "Please wait…"
            ) : (
              <>Start Now ({getQuestionCount()} questions)</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TestInstructionsPage;
