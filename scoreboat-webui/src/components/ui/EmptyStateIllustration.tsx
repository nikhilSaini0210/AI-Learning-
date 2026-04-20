import { SearchX } from "lucide-react";
import type { FC, ReactNode } from "react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
}

const EmptyStateIllustration: FC<EmptyStateProps> = ({
  title = "No results found",
  description = "Try adjusting your search or filters",
  icon,
}) => {
  return (
    <div className="mt-10 flex flex-col items-center justify-center text-center px-4">
      {/* Icon wrapper */}
      <div
        className="mb-4 flex h-16 w-16 items-center justify-center rounded-full 
                      bg-gray-100 text-gray-500
                      dark:bg-blue-900 dark:text-gray-400"
      >
        {icon ?? <SearchX className="h-8 w-8" />}
      </div>

      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
        {title}
      </h3>

      <p className="mt-1 max-w-xs text-sm text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
};

export default EmptyStateIllustration;
