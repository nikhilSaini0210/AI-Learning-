import type { FC } from "react";

interface InfoRowProps {
  label: string;
  value: string;
  className?: string;
  helperText?: string;
}

const InfoRow: FC<InfoRowProps> = ({ label, value, className = "", helperText }) => (
  <div
    className={`flex justify-between items-center py-3 border-b border-gray-200
                   dark:border-gray-700 last:border-0 group transition-colors
                   duration-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 px-2 -mx-2
                   rounded ${className}`}
  >
    <div className="flex flex-col">
      <span className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
        {label}
      </span>
      {helperText && (
        <span className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">
          {helperText}
        </span>
      )}
    </div>
    <span
      className="font-medium text-gray-900 dark:text-white text-sm sm:text-base
                     transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
    >
      {value}
    </span>
  </div>
);

export default InfoRow;
