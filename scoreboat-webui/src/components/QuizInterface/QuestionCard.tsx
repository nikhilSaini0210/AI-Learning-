import { useState, type FC } from "react";
import Button from "../ui/Button";
import type {
  AddBookmarkPayload,
  BookmarkQuestion,
  Question,
  QuizType,
} from "../../types";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BringToFront,
  Loader2,
} from "lucide-react";
import { useBookmark } from "../../hooks/useBookmark";

interface Props {
  typeMode?: QuizType;
  questions: Question[];
  currentQuestion: number;
  handleSelectAnswer: (idx: number) => void;
  selectedAnswer: number | null;
  handleQuestions: () => void;
  handlePrevious?: () => void;
  handleFlashcards?: () => void;
  questionsLength: number;
  nextLoading?: boolean;
  isRedirecting?: boolean;
}

const QuestionCard: FC<Props> = ({
  typeMode,
  questions = [],
  currentQuestion = 0,
  handleSelectAnswer,
  selectedAnswer,
  handleQuestions,
  handlePrevious,
  handleFlashcards,
  questionsLength,
  nextLoading,
  isRedirecting,
}) => {
  const [showResult, setShowResult] = useState(false);
  const { addToBookmark, bookmarks, removeToBookmark } = useBookmark();

  const isBookmarked = bookmarks.some(
    (b) =>
      b.bookmarkType === "question" &&
      b.question?.question === questions[currentQuestion].question,
  );

  const handleAnswer = (index: number) => {
    if (typeMode === "prep_test") {
      setShowResult(true);
      if (selectedAnswer === -1) {
        handleSelectAnswer(index);
      }
      return;
    } else {
      handleSelectAnswer(index);
    }
  };

  const onClickPrevios = () => {
    setShowResult(false);
    if (handlePrevious) {
      handlePrevious();
    }
  };

  const onClickNext = () => {
    setShowResult(false);
    handleQuestions();
  };

  const onAddToBookmark = async (q: BookmarkQuestion) => {
    const payload: AddBookmarkPayload = {
      bookmarkType: "question",
      question: q,
    };
    await addToBookmark(payload);
  };

  const onRemoveBookmark = async () => {
    const bookmark = bookmarks.find(
      (b) =>
        b.bookmarkType === "question" &&
        b.question?.question === questions[currentQuestion].question,
    );

    if (!bookmark) return;
    await removeToBookmark(bookmark._id);
  };

  const getOptionStyle = (index: number): string => {
    if (!showResult) {
      return selectedAnswer === index
        ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10 shadow-lg"
        : "border-gray-300 dark:border-gray-600 bg-white dark:bg-transparent hover:border-gray-400 dark:hover:border-gray-500";
    }

    if (index === questions[currentQuestion].correctAnswer) {
      return "border-green-500 bg-green-50 dark:bg-green-500/10 shadow-lg";
    }
    if (
      selectedAnswer === index &&
      index !== questions[currentQuestion].correctAnswer
    ) {
      return "border-red-500 bg-red-50 dark:bg-red-500/10 shadow-lg";
    }
    return "border-gray-300 dark:border-gray-600 bg-white dark:bg-transparent opacity-60";
  };

  return (
    <div
      className={`rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 md:p-8 dark:bg-linear-to-br dark:from-gray-900 dark:to-gray-800 dark:border-gray-700 bg-white border border-gray-200`}
    >
      <div className="flex items-center justify-between mb-4 sm:mb-4">
        <p className="text-xs sm:text-sm md:text-base font-medium text-slate-600 dark:text-slate-400">
          {questions[currentQuestion].subject}
        </p>
        <div className="flex items-center gap-2">
          {/* <span
            className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-semibold shrink-0 capitalize ${getDifficultyColor(
              questions[currentQuestion].difficulty
            )}`}
          >
            {questions[currentQuestion].difficulty}
          </span> */}
          <button
            onClick={() =>
              isBookmarked
                ? onRemoveBookmark()
                : onAddToBookmark(questions[currentQuestion])
            }
            className={`p-1.5 rounded-full transition ${
              isBookmarked
                ? "text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400"
                : "text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
            aria-label="Bookmark question"
          >
            {isBookmarked ? (
              <BookmarkCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Bookmark className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>
        </div>
      </div>

      <h3
        className={`text-lg sm:text-xl md:text-2xl font-semibold mb-2 sm:mb-4 leading-relaxed dark:text-white text-gray-900`}
      >
        {questions[currentQuestion].question}
      </h3>

      <div className="space-y-2 sm:space-y-3 md:space-y-4 mb-6 sm:mb-8">
        {questions[currentQuestion].options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswer(index)}
            className={`w-full text-left p-3 sm:p-2 md:p-3 rounded-lg sm:rounded-xl border-2 transition-all duration-200 ${getOptionStyle(
              index,
            )} ${showResult ? "cursor-default" : "cursor-pointer"}`}
          >
            <span
              className={`text-sm sm:text-base md:text-lg dark:text-white text-gray-900`}
            >
              {String.fromCharCode(65 + index)}. {option}
            </span>
          </button>
        ))}
      </div>

      {showResult && (
        <div
          className={`p-3 sm:p-2 md:p-3 rounded-lg sm:rounded-xl mb-4 sm:mb-6 ${
            selectedAnswer === questions[currentQuestion].correctAnswer
              ? "bg-green-50 dark:bg-green-500/10 border-2 border-green-500"
              : "bg-red-50 dark:bg-red-500/10 border-2 border-red-500"
          }`}
        >
          <h4
            className={`font-semibold mb-2 text-sm sm:text-base md:text-lg ${
              selectedAnswer === questions[currentQuestion].correctAnswer
                ? "text-green-700 dark:text-green-400"
                : "text-red-700 dark:text-red-400"
            }`}
          >
            {selectedAnswer === questions[currentQuestion].correctAnswer
              ? "Correct!"
              : "Incorrect"}
          </h4>
          <p className="text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-300">
            {questions[currentQuestion].explanation}
          </p>
        </div>
      )}

      {showResult && questions[currentQuestion].keywords.length > 0 && (
        <div className="my-3 sm:my-4">
          <h4 className="text-xs sm:text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
            Keywords:
          </h4>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {questions[currentQuestion].keywords.map((keyword, index) => (
              <span
                key={index}
                className="px-2 capitalize sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      <div
        className={`flex gap-2 sm:gap-3 md:gap-4 ${
          typeMode === "prep_test"
            ? "flex-col sm:flex-row sm:items-center sm:justify-between"
            : "flex-col sm:flex-row sm:items-center sm:justify-end"
        }`}
      >
        {typeMode === "prep_test" && (
          <Button
            onClick={onClickPrevios}
            disabled={currentQuestion === 0}
            className={`w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base rounded-full bg-gray-200 text-gray-900 
        hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 border-0 ring-0 focus:ring-0 hover:scale-105 duration-200 ease-out active:scale-95 
        font-semibold transition-all ${
          currentQuestion === 0 ? "opacity-30 cursor-not-allowed" : ""
        }`}
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            Previous
          </Button>
        )}

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4 w-full sm:w-auto sm:items-center sm:justify-end">
          {typeMode === "prep_test" && (
            <Button
              onClick={handleFlashcards}
              className={`w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base rounded-full  text-white
               bg-linear-to-r from-emerald-500/90 to-emerald-600/90
            hover:from-emerald-600 hover:to-emerald-700 hover:scale-105 duration-200 ease-out active:scale-95 
              font-semibold transition-all border-0 ring-0 focus:ring-0`}
            >
              {isRedirecting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <BringToFront className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden xs:inline">Flashcards</span>
                  <span className="xs:hidden">Flashcards</span>
                </>
              )}
            </Button>
          )}

          <Button
            onClick={onClickNext}
            disabled={nextLoading}
            className="w-full sm:w-auto px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base rounded-full font-semibold 
        bg-gray-900 text-white hover:bg-gray-800 border-0 ring-0 focus:ring-0
        dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100 hover:scale-105 transition-all duration-200 ease-out active:scale-95"
          >
            {nextLoading ? (
              <>
                {currentQuestion === questionsLength - 1
                  ? "Submitting..."
                  : "Loading..."}
              </>
            ) : (
              <>
                {currentQuestion === questionsLength - 1 ? "Submit" : "Next"}
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
