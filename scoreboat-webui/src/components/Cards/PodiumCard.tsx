import type { FC } from "react";
import type { ExamResult } from "../../types";
import Medal from "./Medal";
import { formatDate, formatSecToMin } from "../../utils/formatedValues";

interface Props {
  place: number | undefined;
  user: ExamResult;
}

const PodiumCard: FC<Props> = ({ place, user }) => {
  const gradientBg =
    place === 1
      ? "from-yellow-400 via-amber-400 to-orange-500 dark:from-yellow-500 dark:via-amber-500 dark:to-orange-600"
      : place === 2
        ? "from-blue-400 via-indigo-500 to-purple-600 dark:from-blue-500 dark:via-indigo-600 dark:to-purple-700"
        : "from-orange-400 via-rose-500 to-pink-600 dark:from-orange-500 dark:via-rose-600 dark:to-pink-700";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-6 
        bg-linear-to-br ${gradientBg} 
        text-white shadow-xl 
        flex flex-col items-center justify-center text-center 
        min-h-80
        transition-all hover:scale-105`}
    >
      <div className="absolute inset-0 bg-white/10 blur-2xl" />

      <div className="relative z-10 flex flex-col items-center">
        <Medal place={place || 0} />

        <div className="mt-3 text-2xl font-bold">#{place}</div>

        <div className="mt-2 text-base font-semibold text-white/90">
          {user.user.username}
        </div>

        <div className="mt-4 text-4xl font-extrabold">
          {user.scorePercentage}%
        </div>

        <div className="mt-2 text-sm text-white/80">
          Time: {formatSecToMin(user.timeTaken)}
        </div>

        <div className="text-sm text-white/80">
          Date: {formatDate(user.examDate)}
        </div>

        <div className="text-sm text-white/80">
          Questions: {user.correct}/{user.totalQuestions}
        </div>

        <div className="mt-4">
          <span
            className="inline-block px-3 py-1.5 rounded-full 
                bg-white/20 backdrop-blur 
              text-xs font-medium text-white"
          >
            {user.exam} - {user.subject}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PodiumCard;
