import { Tag, Trash2 } from "lucide-react";
import { type FC } from "react";
import type { Bookmark } from "../../types";
import { formatDate } from "../../utils/formatedValues";
import { getTypeColor } from "../../utils/color";

interface ListBookmarkProps {
  bookmarks: Bookmark[];
  selectedBookmarks: string[];
  toggleSelectBookmark: (bookmark: Bookmark) => void;
  handleDeleteBookmark: (id: string) => void;
  handleOpenBookmark: (id: string) => void;
}

const ListBookmarks: FC<ListBookmarkProps> = ({
  bookmarks,
  selectedBookmarks,
  toggleSelectBookmark,
  handleDeleteBookmark,
  handleOpenBookmark,
}) => {
  return (
    <div className="space-y-4">
      {bookmarks.map((bookmark, index) => {
        const isFlashcard = bookmark.bookmarkType === "flashcard";

        // const keywords = isFlashcard
        //   ? (bookmark.flashcard.keywords ?? [])
        //   : (bookmark.question.keywords ?? []);

        // const difficulty =
        //   bookmark.flashcard?.difficulty ?? bookmark.question?.difficulty;

        return (
          <div
            key={bookmark._id}
            onClick={() => handleOpenBookmark(bookmark._id)}
            className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 sm:p-4 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer opacity-0 animate-fade-in"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={selectedBookmarks.includes(bookmark._id)}
                onChange={() => toggleSelectBookmark(bookmark)}
                onClick={(e) => e.stopPropagation()}
                className="mt-1.5 h-4 w-4 shrink-0 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg line-clamp-1 font-semibold text-gray-900 dark:text-white truncate">
                        {isFlashcard
                          ? bookmark.flashcard.heading
                          : bookmark.question.question}
                      </h3>

                      {/* <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {isFlashcard
                          ? bookmark.flashcard.concept
                          : bookmark.question.question}
                      </p> */}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteBookmark(bookmark._id);
                    }}
                    className="text-gray-400 hover:text-red-600 transition-opacity opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-2 sm:space-y-0">
                  {/* Row 1 */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span
                      className={`capitalize px-3 py-1 text-xs sm:text-sm font-medium rounded-full ${getTypeColor(
                        bookmark.bookmarkType,
                      )}`}
                    >
                      {bookmark.bookmarkType}
                    </span>

                    {/* <span
                      className={`capitalize px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(
                        difficulty,
                      )}`}
                    >
                      {difficulty}
                    </span> */}

                    <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <Tag className="w-3 h-3" />
                      {bookmark.flashcard?.subject ??
                        bookmark.question?.subject}
                    </span>
                    <div className="text-xs text-gray-500 dark:text-gray-400 sm:text-right">
                      {formatDate(bookmark.createdAt)}
                    </div>
                  </div>

                  {/* {keywords.length > 0 && (
                    <div className="flex flex-wrap gap-2 sm:mt-4">
                      {keywords.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="capitalize px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )} */}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ListBookmarks;
