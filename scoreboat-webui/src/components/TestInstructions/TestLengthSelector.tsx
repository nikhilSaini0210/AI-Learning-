import type { FC } from "react";
import type { QuestionOption, QuestionType } from "../../types";

interface Props {
  options: QuestionOption[];
  selected: QuestionType;
  onChange: (length: QuestionType) => void;
}

const TestLengthSelector: FC<Props> = ({ selected, onChange, options }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`px-4 py-2 sm:py-2 rounded-full font-medium text-sm sm:text-base transition-all ${
            selected === option.value
              ? "bg-blue-600  hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30"
              : "bg-gray-200 dark:bg-gray-700 text-white dark:text-gray-900 hover:bg-gray-300 dark:hover:bg-gray-600"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};

export default TestLengthSelector;
