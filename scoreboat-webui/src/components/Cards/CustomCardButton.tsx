import { type FC } from "react";
import type { PublicCatalogItem } from "../../types";

interface CardProps {
  item: PublicCatalogItem;
  isSelected: boolean;
  onClick: () => void;
}

const CustomCardButton: FC<CardProps> = ({ item, isSelected, onClick }) => {
  return (
    <button
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`Select ${item.title}`}
      className={`
        w-full
        rounded-full border-2
        relative overflow-hidden
        transition-all duration-200 ease-in-out
        focus:outline-none focus-visible:ring-4 focus-visible:ring-opacity-40
        disabled:opacity-50 disabled:cursor-not-allowed
        py-4 sm:py-5 md:py-5 lg:py-6 px-2

        ${
          isSelected
            ? "bg-blue-600/95 dark:bg-blue-800/70 border-blue-600 dark:border-blue-400 shadow-md"
            : "bg-transparent border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
        }
      `}
    >
      <div className="flex items-center justify-center gap-4">
        <div className="min-w-0">
          <h3
            className={`
              text-sm sm:text-lg md:text-xl font-semibold text-center
              transition-colors
              ${isSelected ? "text-white" : "text-gray-800 dark:text-gray-100"}
            `}
          >
            {item.title}
          </h3>
        </div>
      </div>
    </button>
  );
};

export default CustomCardButton;
