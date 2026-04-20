import { type FC } from "react";

interface Props {
  label: string;
}

const RedirectingLoading: FC<Props> = ({ label }) => {
  return (
    <div className="mt-6 sm:mt-8 text-center">
      <div className="inline-flex items-center gap-3 px-6 py-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 dark:border-blue-400"></div>
        <span className="text-sm sm:text-base text-blue-700 dark:text-blue-300 font-medium">
          {label}
        </span>
      </div>
    </div>
  );
};

export default RedirectingLoading;
