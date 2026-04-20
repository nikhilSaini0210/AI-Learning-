import type { FC } from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const PaginationControls: FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  return (
    <div className="flex items-center gap-2">
      <button
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="px-3 py-1.5 rounded-lg text-sm font-medium
          bg-gray-100 dark:bg-gray-800
          text-gray-700 dark:text-gray-200
          disabled:opacity-50 disabled:cursor-not-allowed
          hover:bg-gray-200 dark:hover:bg-gray-700"
      >
        Prev
      </button>

      <span className="text-sm text-gray-600 dark:text-gray-300">
        Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
      </span>

      <button
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="px-3 py-1.5 rounded-lg text-sm font-medium
          bg-gray-100 dark:bg-gray-800
          text-gray-700 dark:text-gray-200
          disabled:opacity-50 disabled:cursor-not-allowed
          hover:bg-gray-200 dark:hover:bg-gray-700"
      >
        Next
      </button>
    </div>
  );
};

export default PaginationControls;
