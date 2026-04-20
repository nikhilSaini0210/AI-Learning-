import { MessageCircle } from "lucide-react";
import { type FC } from "react";
import type { Bookmark } from "../../types";

interface BookmarkNotesProps {
  bookmark: Bookmark;
  notes: string;
  setNotes: (notes: string) => void;
  handleSaveNotes: () => void;
}

const BookmarkNotes: FC<BookmarkNotesProps> = ({
  bookmark,
  notes,
  setNotes,
  handleSaveNotes,
}) => {
  return (
    <div className="space-y-4">
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <h3 className="font-semibold text-yellow-900 dark:text-yellow-200 mb-2 flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Your Notes
        </h3>
        <p className="text-sm text-yellow-800 dark:text-yellow-300">
          Add your personal notes, highlights, or thoughts about this{" "}
          {bookmark.bookmarkType}.
        </p>
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Write your notes here..."
        className="w-full h-64 px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
      />
      <div className="flex justify-end gap-3">
        <button
          onClick={() => setNotes("")}
          className="px-6 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors font-medium"
        >
          Clear
        </button>
        <button
          onClick={handleSaveNotes}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          Save Notes
        </button>
      </div>
    </div>
  );
};

export default BookmarkNotes;
