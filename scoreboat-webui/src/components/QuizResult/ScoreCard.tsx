import { type FC, useEffect, useState } from "react";
import Card from "./Card";
import { getScoreConfig } from "../../utils/sda";

interface Props {
  score: number;
  correctCount: number;
  totalQuestions: number;
}

const ScoreCard: FC<Props> = ({ score, correctCount, totalQuestions }) => {
  const { gradient, textColor, text, label, Icon } = getScoreConfig(score);

  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setProgress(score);
    }, 200);

    return () => clearTimeout(timeout);
  }, [score]);

  return (
    <Card>
      <h2 className="text-lg md:text-xl font-semibold mb-6 text-gray-900 dark:text-white">
        Score
      </h2>

      <div className="text-center">
        <div className="flex justify-center mb-3">
          <span
            className={`inline-flex items-center gap-2 px-4 py-1 rounded-full text-sm font-medium
            bg-gray-100 dark:bg-slate-800 ${textColor}`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </span>
        </div>
        <div
          className={`text-5xl md:text-6xl lg:text-7xl font-bold mb-3 ${textColor}`}
        >
          {score}%
        </div>
        <p className="text-sm md:text-base mb-4 text-gray-700 dark:text-gray-300">
          {text}
        </p>
        <div className="h-2 rounded-full mb-4 bg-gray-200 dark:bg-slate-700 overflow-hidden">
          <div
            className={`h-full rounded-full bg-linear-to-r ${gradient}
            transition-all duration-700 ease-out`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400">
          {correctCount} out of {totalQuestions} questions correct
        </p>
      </div>
    </Card>
  );
};

export default ScoreCard;
