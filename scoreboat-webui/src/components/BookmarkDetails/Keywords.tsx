import { type FC } from "react";
import type { BookmarkFlashcard, BookmarkQuestion } from "../../types";

interface KeywordsProps {
  isFlashcard: boolean;
  flashcardData: BookmarkFlashcard | null;
  questionData: BookmarkQuestion | null;
}

const Keywords: FC<KeywordsProps> = ({
  isFlashcard,
  flashcardData,
  questionData,
}) => {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {(isFlashcard ? flashcardData?.keywords : questionData?.keywords)?.map(
        (keyword, idx) => (
          <span
            key={idx}
            className="px-3 capitalize py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-indigo-100 hover:text-indigo-700 dark:hover:bg-indigo-900 dark:hover:text-indigo-300 transition-colors cursor-pointer"
          >
            # {keyword}
          </span>
        )
      )}
    </div>
  );
};

export default Keywords;
