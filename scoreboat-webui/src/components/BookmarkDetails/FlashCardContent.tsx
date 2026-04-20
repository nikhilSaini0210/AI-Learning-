import { Lightbulb } from "lucide-react";
import { type FC } from "react";
import type { BookmarkFlashcard } from "../../types";

interface FlashCardContentProps {
  flashcardData: BookmarkFlashcard;
}

const FlashCardContent: FC<FlashCardContentProps> = ({ flashcardData }) => {
  return (
    <div className="p-6 bg-linear-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-200 dark:border-purple-800 rounded-xl">
      <div className="flex items-start gap-3 mb-3">
        <Lightbulb className="w-6 h-6 text-purple-600 dark:text-purple-400 shrink-0 mt-1" />
        <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-200">
          Concept
        </h3>
      </div>
      <p className="text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-line">
        {flashcardData.concept}
      </p>
    </div>
  );
};

export default FlashCardContent;
