import { type FC } from "react";
import { AlertCircle } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  handleBack?: () => void;
}

const EmptyState: FC<EmptyStateProps> = ({
  handleBack,
  title = "No Questions Found",
  description = "We couldn't generate questions for this selection. Please try again or change your options.",
}) => {
  const onBack = () => {
    if (handleBack) {
      handleBack();
      return;
    } else {
      window.history.back();
    }
  };

  return (
    <div className="flex min-h-[calc(80vh-8rem)] items-center justify-center">
      <div className="flex flex-col items-center text-center max-w-md">
        <div className="flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 mb-6">
          <AlertCircle className="w-10 h-10 text-gray-500 dark:text-gray-400" />
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
          {title}
        </h2>

        <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-400">
          {description}
        </p>

        <button
          onClick={onBack}
          className="
            mt-6 px-6 py-3 rounded-lg font-medium
            bg-gray-900 text-white
            dark:bg-white dark:text-gray-900
            hover:bg-gray-800 dark:hover:bg-gray-200
            transition-colors duration-200
          "
        >
          Go Back
        </button>
      </div>
    </div>
  );
};

export default EmptyState;
