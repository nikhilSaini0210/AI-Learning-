import { type FC } from "react";
import HeaderWithProgressBar from "./HeaderWithProgressBar";
import QuestionCard from "./QuestionCard";
import type { Question, QuizType } from "../../types";

interface Props {
  typeQuiz?: QuizType;
  progressPercentage: number;
  timeRemaining?: number;
  currentQuestion: number;
  questionsLength: number;
  questions: Question[];
  handleSelectAnswer: (idx: number) => void;
  selectedAnswer: number | null;
  handleQuestions: () => void;
  handlePrevious?: () => void;
  handleFlashcards?: () => void;
  nextLoading?: boolean;
  isRedirecting?: boolean;
}

const QuizInterface: FC<Props> = ({
  typeQuiz,
  progressPercentage = 0,
  timeRemaining = 0,
  currentQuestion = 0,
  questionsLength = 0,
  questions = [],
  handleSelectAnswer,
  selectedAnswer,
  handleQuestions,
  handlePrevious,
  handleFlashcards,
  nextLoading,
  isRedirecting,
}) => {
  return (
    <div className="max-w-5xl mx-auto">
      <HeaderWithProgressBar
        progressPercentage={progressPercentage}
        timeRemaining={timeRemaining}
        currentQuestion={currentQuestion}
        questionsLength={questionsLength}
        typeMode={typeQuiz}
      />
      <QuestionCard
        typeMode={typeQuiz}
        questions={questions}
        currentQuestion={currentQuestion}
        handleSelectAnswer={handleSelectAnswer}
        selectedAnswer={selectedAnswer}
        handleQuestions={handleQuestions}
        handlePrevious={handlePrevious}
        handleFlashcards={handleFlashcards}
        questionsLength={questionsLength}
        nextLoading={nextLoading}
        isRedirecting={isRedirecting}
      />
    </div>
  );
};

export default QuizInterface;
