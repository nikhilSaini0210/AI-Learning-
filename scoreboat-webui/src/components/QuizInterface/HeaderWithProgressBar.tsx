import { type FC } from "react";
import ProgressBar from "./ProgressBar";
import { Timer } from "lucide-react";
import { formatTime } from "../../utils/formatedValues";
import type { QuizType } from "../../types";

interface Props {
  typeMode?: QuizType;
  progressPercentage: number;
  timeRemaining?: number;
  currentQuestion: number;
  questionsLength: number;
}

const HeaderWithProgressBar: FC<Props> = ({
  typeMode,
  progressPercentage = 0,
  timeRemaining = 0,
  currentQuestion = 0,
  questionsLength = 0,
}) => {
  return (
    <div className="mb-6 sm:mb-8">
      <div className="flex items-center justify-between mb-3">
        <h2
          className={`text-lg sm:text-xl font-semibold dark:text-white text-gray-900`}
        >
          Question {currentQuestion + 1} of {questionsLength}
        </h2>

        {typeMode === "take_exam" && (
          <div className="flex items-center gap-2">
            <Timer className={`w-5 h-5 dark:text-white text-gray-900`} />
            <span
              className={`text-lg sm:text-xl font-semibold dark:text-white text-gray-900`}
            >
              {formatTime(timeRemaining)}
            </span>
          </div>
        )}
      </div>

      <ProgressBar progressPercentage={progressPercentage} />
    </div>
  );
};

export default HeaderWithProgressBar;
