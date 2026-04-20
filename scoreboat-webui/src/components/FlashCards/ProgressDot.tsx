import { type FC } from "react";

interface ProgressDotProps {
  isActive: boolean;
  onClick: () => void;
}

const ProgressDot: FC<ProgressDotProps> = ({ isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`h-2 rounded-full transition-all duration-300 ${
        isActive
          ? "bg-emerald-500 w-8"
          : "bg-slate-400 dark:bg-slate-600 hover:bg-slate-500 dark:hover:bg-slate-500 w-2"
      }`}
      aria-label="Navigate to card"
    />
  );
};

export default ProgressDot;
