import { type FC } from "react";
import { RefreshCw } from "lucide-react";

interface ErrorStateProps {
  heading?: string;
  message?: string;
  onRetry?: () => void;
  fullHeight?: boolean;
  btnLabel?: string;
}

const ErrorState: FC<ErrorStateProps> = ({
  heading = "Oops! Something broke",
  message = "Something went wrong",
  onRetry,
  fullHeight = false,
  btnLabel = "Try Again",
}) => {
  return (
    <div
      className={`
        flex items-center justify-center
        ${fullHeight ? "min-h-[60vh]" : "py-10"}
      `}
    >
      <div
        className="
          w-full max-w-md
          rounded-2xl
          border
          bg-linear-to-br from-gray-50 to-gray-100 
        dark:from-gray-700 dark:to-gray-800 border-gray-200 
        dark:border-gray-600 transition-all duration-300
          shadow-sm
          p-6
          text-center
        "
      >
        <div
          className="
            mx-auto mb-4
            flex h-12 w-12 items-center justify-center
            rounded-full
            bg-red-100 dark:bg-red-900/30
          "
        >
          <RefreshCw className="h-6 w-6 text-red-500 animate-spin-slow" />
        </div>

        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
          {heading}
        </h3>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          {message}
        </p>

        {onRetry && (
          <button
            onClick={onRetry}
            className="
              mt-5
              inline-flex items-center gap-2
              rounded-lg
              bg-black dark:bg-white
              px-4 py-2
              text-sm font-medium
              text-white dark:text-black
              hover:opacity-90
              transition
            "
          >
            <RefreshCw className="h-4 w-4" />
            {btnLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorState;
