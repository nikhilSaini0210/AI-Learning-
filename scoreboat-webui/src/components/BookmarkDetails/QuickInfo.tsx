import { type FC } from "react";
import type { BookmarkFlashcard, BookmarkQuestion } from "../../types";

interface QuickInfoProps {
  isFlashcard: boolean;
  flashcardData: BookmarkFlashcard | null;
  questionData: BookmarkQuestion | null;
}

const QuickInfo: FC<QuickInfoProps> = ({
  isFlashcard,
  flashcardData,
  questionData,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-xl opacity-0 animate-fade-in delay-300">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Quick Info
      </h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-gray-600 dark:text-gray-400 text-sm">
            Subject
          </span>
          <span className="font-semibold text-gray-900 dark:text-white">
            {isFlashcard ? flashcardData?.subject : questionData?.subject}
          </span>
        </div>
        {isFlashcard && flashcardData?.topic && (
          <div className="flex items-center justify-between">
            <span className="text-gray-600 dark:text-gray-400 text-sm">
              Topic
            </span>
            <span className="font-semibold text-gray-900 dark:text-white">
              {flashcardData.topic}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-gray-600 dark:text-gray-400 text-sm">
            Keywords
          </span>
          <span className="font-semibold text-gray-900 dark:text-white">
            {(isFlashcard ? flashcardData?.keywords : questionData?.keywords)
              ?.length || 0}
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuickInfo;
