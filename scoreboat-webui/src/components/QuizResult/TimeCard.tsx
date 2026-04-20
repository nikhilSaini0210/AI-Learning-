import { useMemo, type FC } from "react";
import Card from "./Card";
import { formatSecToMin } from "../../utils/formatedValues";

interface Props {
  timeTaken: number;
  totalQuestions: number;
}

const TimeCard: FC<Props> = ({ timeTaken, totalQuestions }) => {
  const avgTimePerQuestion = useMemo(() => {
    if (!totalQuestions || timeTaken <= 0) return 0;
    return Math.round(timeTaken / totalQuestions);
  }, [timeTaken, totalQuestions]);

  return (
    <Card>
      <h2 className="text-base sm:text-lg md:text-xl font-semibold mb-4 sm:mb-6 text-gray-900 dark:text-white text-center sm:text-left">
        Time Taken
      </h2>

      <div className="text-center">
        <div
          className="
            font-bold mb-3 sm:mb-4
            text-4xl sm:text-5xl md:text-6xl lg:text-7xl
            text-gray-900 dark:text-white
          "
        >
          {formatSecToMin(timeTaken)}
        </div>
        <p className="text-xs sm:text-sm md:text-base text-gray-600 dark:text-gray-400 px-2 sm:px-6">
          Average time per question:{" "}
          <span className="font-medium text-gray-800 dark:text-gray-300">
            {avgTimePerQuestion} seconds
          </span>
        </p>
      </div>
    </Card>
  );
};

export default TimeCard;
