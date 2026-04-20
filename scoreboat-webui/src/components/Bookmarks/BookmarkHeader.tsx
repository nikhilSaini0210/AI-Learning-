import { Bookmark } from "lucide-react";
import { type FC } from "react";
import BackButton from "../ui/BackButton";

interface BookmarkHeaderProps {
  bookmarksCount: number;
}

const BookmarkHeader: FC<BookmarkHeaderProps> = ({ bookmarksCount }) => {

  return (
    <header className="mb-8 opacity-0 animate-fade-in">
      <BackButton title="Back to Profile" />
      <div className="flex items-center gap-4 mb-4">
        <div className="w-14 h-14 rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
          <Bookmark className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            My Bookmarks
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {bookmarksCount} saved {bookmarksCount === 1 ? "item" : "items"}
          </p>
        </div>
      </div>
    </header>
  );
};

export default BookmarkHeader;
