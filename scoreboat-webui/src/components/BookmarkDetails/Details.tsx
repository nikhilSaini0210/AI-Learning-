import { Calendar, Clock, Tag } from "lucide-react";
import { type FC } from "react";
import type {
  Bookmark,
  BookmarkFlashcard,
  BookmarkQuestion,
} from "../../types";
import { formatDate } from "../../utils/formatedValues";

interface DetailsProps {
  isFlashcard: boolean;
  flashcardData: BookmarkFlashcard | null;
  questionData: BookmarkQuestion | null;
  bookmark: Bookmark;
}

const Details: FC<DetailsProps> = ({
  // isFlashcard,
  // flashcardData,
  // questionData,
  bookmark,
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-1">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">Date Added</span>
          </div>
          <p className="font-semibold text-gray-900 dark:text-white">
            {formatDate(bookmark.createdAt)}
          </p>
        </div>
        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-1">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Last Updated</span>
          </div>
          <p className="font-semibold text-gray-900 dark:text-white">
            {formatDate(bookmark.updatedAt)}
          </p>
        </div>
        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-1">
            <Tag className="w-4 h-4" />
            <span className="text-sm">Type</span>
          </div>
          <p className="font-semibold text-gray-900 dark:text-white capitalize">
            {bookmark.bookmarkType}
          </p>
        </div>
        {/* <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-1">
            <Star className="w-4 h-4" />
            <span className="text-sm">Difficulty</span>
          </div>
          <p className="font-semibold text-gray-900 dark:text-white capitalize">
            {isFlashcard ? flashcardData?.difficulty : questionData?.difficulty}
          </p>
        </div> */}
      </div>
    </div>
  );
};

export default Details;
