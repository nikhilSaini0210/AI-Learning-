import { type FC } from "react";
import type { BookmarkQuestion } from "../../types";
import { CheckCircle, HelpCircle, Lightbulb } from "lucide-react";

interface QuestionContentProps {
  questionData: BookmarkQuestion;
  selectedAnswer: number | null;
  showAnswer: boolean;
  handleAnswerSelect: (index: number) => void;
  checkAnswer: () => void;
  setShowAnswer: (value: boolean) => void;
  setSelectedAnswer: (value: number | null) => void;
}

const QuestionContent: FC<QuestionContentProps> = ({
  questionData,
  selectedAnswer,
  showAnswer,
  handleAnswerSelect,
  checkAnswer,
  setShowAnswer,
  setSelectedAnswer,
}) => {
  return (
    <div className="space-y-6">
      <div className="p-6 bg-linear-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
        <div className="flex items-start gap-3 mb-3">
          <HelpCircle className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0 mt-1" />
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-200">
            Question
          </h3>
        </div>
        <p className="text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
          {questionData.question}
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Options
        </h3>
        {questionData.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerSelect(index)}
            disabled={showAnswer}
            className={`w-full p-4 text-left rounded-xl border-2 transition-all duration-300 ${
              showAnswer
                ? index === questionData.correctAnswer - 1
                  ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                  : selectedAnswer === index
                  ? "border-red-500 bg-red-50 dark:bg-red-900/20"
                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                : selectedAnswer === index
                ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20"
                : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-indigo-300 dark:hover:border-indigo-700"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                  showAnswer
                    ? index === questionData.correctAnswer - 1
                      ? "bg-green-500 text-white"
                      : selectedAnswer === index
                      ? "bg-red-500 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                    : selectedAnswer === index
                    ? "bg-indigo-500 text-white"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                }`}
              >
                {String.fromCharCode(65 + index)}
              </div>
              <span className="text-gray-900 dark:text-white flex-1">
                {option}
              </span>
              {showAnswer && index === questionData.correctAnswer - 1 && (
                <CheckCircle className="w-5 h-5 text-green-500" />
              )}
            </div>
          </button>
        ))}
      </div>

      {!showAnswer && selectedAnswer !== null && (
        <button
          onClick={checkAnswer}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
        >
          Check Answer
        </button>
      )}

      {showAnswer && (
        <div className="p-6 bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-xl opacity-0 animate-fade-in">
          <div className="flex items-start gap-3 mb-3">
            <Lightbulb className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0 mt-1" />
            <h3 className="text-lg font-semibold text-green-900 dark:text-green-200">
              Explanation
            </h3>
          </div>
          <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
            {questionData.explanation}
          </p>
          <button
            onClick={() => {
              setShowAnswer(false);
              setSelectedAnswer(null);
            }}
            className="mt-4 px-6 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
};

export default QuestionContent;
