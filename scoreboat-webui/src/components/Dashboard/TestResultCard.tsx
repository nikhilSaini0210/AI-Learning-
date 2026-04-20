import { type FC } from "react";
import Badge from "./Badge";
import type { ExamResult } from "../../types";
import DashBoardButton from "./DashBoardButton";
import { RotateCcw } from "lucide-react";
import { formatDate, formatSecToMin } from "../../utils/formatedValues";

interface TestResultCardProps {
  test: ExamResult;
  handleRetake: (t: ExamResult) => void;
}

const TestResultCard: FC<TestResultCardProps> = ({ test, handleRetake }) => {
  const getBadgeVariant = (t: number) => {
    switch (t) {
      case 25:
        return "short";
      case 40:
        return "medium";
      case 60:
        return "long";
      default:
        return "medium";
    }
  };

  return (
    <div className="flex flex-col mt-4 sm:flex-row sm:items-center justify-between gap-4 p-4 border border-gray-200 dark:border-gray-700 transition-colors rounded-lg">
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {test.exam}
          </h3>
          <Badge variant={"default"}>{"Exam"}</Badge>
          <Badge variant="outline">
            {getBadgeVariant(test.totalQuestions)}
          </Badge>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          {test.subject} • Score: {test.correct}/{test.totalQuestions} (
          {test.scorePercentage}%) • Time: {formatSecToMin(test.timeTaken)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-500">
          {formatDate(test.examDate)}
        </p>
      </div>
      <div className="shrink-0">
        <DashBoardButton
          variant="secondary"
          icon={RotateCcw}
          onClick={() => handleRetake(test)}
        >
          Retake
        </DashBoardButton>
      </div>
    </div>
  );
};

export default TestResultCard;
