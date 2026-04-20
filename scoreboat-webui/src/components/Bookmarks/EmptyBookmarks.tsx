import { Bookmark } from "lucide-react";
import { type FC } from "react";

interface Props {
  searchQuery?: string;
}

const EmptyBookmarks: FC<Props> = ({ searchQuery }) => {
  return (
    <div className="text-center py-16 opacity-0 animate-fade-in delay-200">
      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
        <Bookmark className="w-10 h-10 text-gray-400" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        No bookmarks found
      </h3>
      <p className="text-gray-600 dark:text-gray-400">
        {searchQuery
          ? "Try adjusting your search or filters"
          : "Start bookmarking your favorite content"}
      </p>
    </div>
  );
};

export default EmptyBookmarks;
