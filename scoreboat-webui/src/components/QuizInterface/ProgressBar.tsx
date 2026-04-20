import { type FC } from "react";

interface Props {
  progressPercentage: number;
}

const ProgressBar: FC<Props> = ({ progressPercentage = 0 }) => {
  return (
    <div
      className={`h-2 rounded-full overflow-hidden 
        dark:bg-slate-700 bg-gray-300
      `}
    >
      <div
        className={`h-full transition-all duration-300 
           dark:bg-white bg-gray-900
        `}
        style={{ width: `${progressPercentage}%` }}
      />
    </div>
  );
};

export default ProgressBar;
