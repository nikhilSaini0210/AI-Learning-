import type { FC } from "react";
import { BookOpen, BringToFront, FileText } from "lucide-react";
import type { ModeColor } from "../../types";
import { useAuth } from "../../hooks/useAuth";

interface Props {
  type: string;
  title: string;
  description: string;
  onClick: () => void;
}

const ModeCard: FC<Props> = ({ type, title, description, onClick }) => {
  const { userInfo } = useAuth();

  const getRemainingExams = () => {
    let remainingExams;
    if (userInfo?.user?.planType === "FREE") {
      remainingExams =
        type === "take_exam"
          ? userInfo?.subscription?.examsRemaining
          : type === "prep_test"
            ? userInfo?.subscription?.mockTestsRemaining
            : userInfo?.subscription?.flashCardsRemainingThisWeek;
    } else {
      remainingExams =
        type === "take_exam"
          ? userInfo?.subscription?.examsRemainingThisMonth
          : type === "prep_test"
            ? userInfo?.subscription?.mockTestsRemainingThisMonth
            : userInfo?.subscription?.flashCardsRemainingThisWeek;
    }

    return remainingExams;
  };

  const getMaxExams = () => {
    let maxExams;
    if (userInfo?.user?.planType === "FREE") {
      maxExams =
        type === "take_exam"
          ? userInfo?.subscription?.totalExams
          : type === "prep_test"
            ? userInfo?.subscription?.totalMockTests
            : userInfo?.subscription?.flashCardsPerWeek;
    } else {
      maxExams =
        type === "take_exam"
          ? userInfo?.subscription?.examsPerMonth
          : type === "prep_test"
            ? userInfo?.subscription?.mockTestsPerMonth
            : userInfo?.subscription?.flashCardsPerWeek;
    }

    return maxExams;
  };

  const colorClasses: Record<ModeColor, string> = {
    blue: `
      bg-linear-to-r from-blue-500/90 to-blue-600/90
      hover:from-blue-600 hover:to-blue-700
      shadow-blue-500/30
    `,
    purple: `
      bg-linear-to-r from-slate-700/90 to-slate-800/90
      hover:from-slate-800 hover:to-slate-900
      shadow-slate-500/30
    `,
    green: `
      bg-linear-to-r from-emerald-500/90 to-emerald-600/90
      hover:from-emerald-600 hover:to-emerald-700
      shadow-emerald-500/30
    `,
  };

  const getIcon = () => {
    switch (type) {
      case "take_exam":
        return <FileText size={16} className="text-white sm:size-[18px]" />;
      case "prep_test":
        return <BookOpen size={16} className="text-white sm:size-[18px]" />;
      case "flashcards":
        return <BringToFront size={16} className="text-white sm:size-[18px]" />;
      default:
        return null;
    }
  };

  return (
    <button
      onClick={onClick}
      className={`
        w-full rounded-full
        px-4 py-2.5 sm:px-6 sm:py-4
        transition-all duration-300
        hover:scale-[1.02] active:scale-[0.98]
        shadow-lg
        ${colorClasses[type === "take_exam" ? "blue" : type === "prep_test" ? "purple" : "green"]}
      `}
    >
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center gap-2 sm:gap-3">
          {getIcon()}
          <span className="text-white font-semibold text-sm sm:text-lg">
            {title} ({getRemainingExams() ?? 0} of {getMaxExams() ?? 5} remaining)
          </span>
        </div>

        <p
          className="
            text-white/90
            text-xs sm:text-sm
            leading-snug
            max-w-[260px] sm:max-w-none
          "
        >
          {description}
        </p>
      </div>
    </button>
  );
};

export default ModeCard;
