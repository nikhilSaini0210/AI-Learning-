import { Trash2, X } from "lucide-react";
import { type FC } from "react";

interface Props {
  selectedBookmarks: string[];
  setSelectedBookmarks: (ids: string[]) => void;
  handleBulkDelete: () => void;
}

const MultiDelete: FC<Props> = ({
  selectedBookmarks,
  setSelectedBookmarks,
  handleBulkDelete,
}) => {
  if (selectedBookmarks.length === 0) return null;

  return (
    <div
      className="
        bg-indigo-50 dark:bg-indigo-900/20
        border border-indigo-200 dark:border-indigo-800
        rounded-xl
        px-4 py-3
        flex items-center justify-between
        gap-3
        animate-fade-in
      "
    >
      <span className="text-sm font-medium text-indigo-900 dark:text-indigo-200 truncate">
        {selectedBookmarks.length} bookmark
        {selectedBookmarks.length !== 1 ? "s" : ""} selected
      </span>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setSelectedBookmarks([])}
          className="
            h-9
            px-2 sm:px-3
            rounded-lg
            bg-indigo-100 dark:bg-indigo-800/50
            text-indigo-700 dark:text-indigo-300
            hover:bg-indigo-100 dark:hover:bg-indigo-800
            transition-colors
            flex items-center justify-center gap-1
          "
          aria-label="Clear selection"
        >
          <X className="w-4 h-4" />
          <span className="hidden sm:inline text-sm font-medium">Clear</span>
        </button>

        <button
          onClick={handleBulkDelete}
          className="
            h-9
            px-2 sm:px-3
            rounded-lg
            bg-red-600 hover:bg-red-700
            text-white
            transition-colors
            flex items-center justify-center gap-1
          "
          aria-label="Delete selected bookmarks"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline text-sm font-medium">
            Delete Selected
          </span>
        </button>
      </div>
    </div>
  );
};

export default MultiDelete;
