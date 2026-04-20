import {
  Bookmark,
  BookmarkCheck,
  Trash2,
} from "lucide-react";
import { type FC } from "react";
import type { Bookmark as BookmarkType } from "../../types";
import { getTypeColor } from "../../utils/color";

interface BadgeAndActionProps {
  bookmark: BookmarkType;
  isFlashcard: boolean;
  isBookmarked: boolean;
  setIsBookmarked: (value: boolean) => void;
  handleDelete: () => void;
}

const BadgeAndAction: FC<BadgeAndActionProps> = ({
  bookmark,
  // isFlashcard,
  isBookmarked,
  handleDelete,
}) => {
  return (
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3">
        <span
          className={`px-3 py-1.5 sm:py-2 text-sm font-semibold rounded-full ${getTypeColor(
            bookmark.bookmarkType
          )}`}
        >
          {bookmark.bookmarkType.charAt(0).toUpperCase() +
            bookmark.bookmarkType.slice(1)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div
          className={`p-2 rounded-lg transition-all duration-300 ${
            isBookmarked
              ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300"
              : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
          } hover:scale-110`}
        >
          {isBookmarked ? (
            <BookmarkCheck className="w-5 h-5" />
          ) : (
            <Bookmark className="w-5 h-5" />
          )}
        </div>
        {/* <button className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-indigo-100 hover:text-indigo-600 dark:hover:bg-indigo-900 dark:hover:text-indigo-300 transition-all duration-300 hover:scale-110">
          <Share2 className="w-5 h-5" />
        </button> */}
        <button
          onClick={handleDelete}
          className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900 dark:hover:text-red-300 transition-all duration-300 hover:scale-110"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default BadgeAndAction;
