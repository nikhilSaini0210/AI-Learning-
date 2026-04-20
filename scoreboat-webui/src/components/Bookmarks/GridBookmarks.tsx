import { ChevronRight, Tag, Trash2 } from "lucide-react";
import { type FC } from "react";
import type { Bookmark } from "../../types";
import { formatDate } from "../../utils/formatedValues";
import { getTypeColor } from "../../utils/color";

interface GridBookmark {
  bookmarks: Bookmark[];
  selectedBookmarks: string[];
  toggleSelectBookmark: (bookmark: Bookmark) => void;
  handleDeleteBookmark: (id: string) => void;
  handleOpenBookmark: (id: string) => void;
}

const GridBookmarks: FC<GridBookmark> = ({
  bookmarks,
  selectedBookmarks,
  toggleSelectBookmark,
  handleDeleteBookmark,
  handleOpenBookmark,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {bookmarks.map((bookmark, index) => {
        const isFlashcard = bookmark.bookmarkType === "flashcard";
        // const keywords =
        //   bookmark.bookmarkType === "flashcard"
        //     ? (bookmark.flashcard.keywords ?? [])
        //     : (bookmark.question.keywords ?? []);

        // const difficulty =
        //   bookmark.flashcard.difficulty ?? bookmark.question.difficulty;

        return (
          <div
            key={bookmark._id}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] group opacity-0 animate-fade-in cursor-pointer"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selectedBookmarks.includes(bookmark._id)}
                  onChange={() => toggleSelectBookmark(bookmark)}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  onClick={(e) => e.stopPropagation()}
                />
                <span
                  className={`capitalize px-3 py-1 sm:py-1 text-sm font-semibold rounded-full ${getTypeColor(
                    bookmark.bookmarkType,
                  )}`}
                >
                  {bookmark.bookmarkType}
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteBookmark(bookmark._id);
                }}
                className="text-gray-400 hover:text-red-600 transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-lg font-semibold line-clamp-1 text-gray-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {isFlashcard
                ? bookmark.flashcard.heading
                : bookmark.question.question}
            </h3>

            <div className="flex flex-wrap gap-2 mb-4">
              {/* <span
                className={`px-2 capitalize py-1 text-xs font-medium rounded-full ${getDifficultyColor(
                  difficulty,
                )}`}
              >
                {difficulty}
              </span> */}
              <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <Tag className="w-3 h-3" />
                {bookmark.flashcard.subject ?? bookmark.question.subject}
              </span>
            </div>

            {/* {keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {keywords.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="capitalize px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full"
                  >
                    # {tag}
                  </span>
                ))}
              </div>
            )} */}

            <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formatDate(bookmark.createdAt)}
              </span>
              <button
                onClick={() => handleOpenBookmark(bookmark._id)}
                className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors flex items-center gap-1 text-sm font-medium"
              >
                Open
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default GridBookmarks;
