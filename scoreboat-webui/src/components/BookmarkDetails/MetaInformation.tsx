import { BookOpen, Tag } from "lucide-react";
import { type FC } from "react";
import type { BookmarkFlashcard, BookmarkQuestion } from "../../types";

interface MetaInformationProps {
  isFlashcard: boolean;
  flashcardData: BookmarkFlashcard | null;
  questionData: BookmarkQuestion | null;
}

const MetaInformation: FC<MetaInformationProps> = ({
  isFlashcard,
  flashcardData,
  questionData,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-4 mb-6">
      <span className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
        <BookOpen className="w-4 h-4" />
        {isFlashcard ? flashcardData?.subject : questionData?.subject}
      </span>
      {isFlashcard && flashcardData?.topic && (
        <span className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
          <Tag className="w-4 h-4" />
          {flashcardData.topic}
        </span>
      )}
      {/* <span
        className={`px-2 capitalize py-1 text-xs font-medium rounded-full ${getDifficultyColor(
          isFlashcard ? flashcardData?.difficulty : questionData?.difficulty
        )}`}
      >
        {(isFlashcard
          ? flashcardData?.difficulty
          : questionData?.difficulty
        )}
      </span> */}
    </div>
  );
};

export default MetaInformation;
