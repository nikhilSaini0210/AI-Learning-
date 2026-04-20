import { Check, Sparkles } from "lucide-react";
import { useEffect, useState, type FC } from "react";
import type { TypeBasedLoadingSteps } from "../../types";

interface Props {
  flashcardsSteps: TypeBasedLoadingSteps;
}

const ExamLoading: FC<Props> = ({ flashcardsSteps }) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const totalDuration = flashcardsSteps.loadingSteps.reduce(
      (sum, step) => sum + step.duration,
      0
    );
    let elapsed = 0;

    const interval = setInterval(() => {
      elapsed += 50;
      const newProgress = Math.min((elapsed / totalDuration) * 100, 100);
      setProgress(newProgress);

      let cumulativeDuration = 0;
      for (let i = 0; i < flashcardsSteps.loadingSteps.length; i++) {
        cumulativeDuration += flashcardsSteps.loadingSteps[i].duration;
        if (elapsed < cumulativeDuration) {
          setCurrentStep(i);
          break;
        }
      }

      if (elapsed >= totalDuration) {
        clearInterval(interval);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [flashcardsSteps]);

  return (
    <div className="w-full max-w-md">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 sm:p-8 md:p-10 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="flex justify-center mb-6 sm:mb-8">
          <div className="relative">
            <div className="absolute inset-0 bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full blur-xl opacity-50 animate-pulse"></div>
            <div className="relative bg-linear-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-full p-4 sm:p-6">
              <Sparkles
                className="w-12 h-12 sm:w-16 sm:h-16 text-indigo-600 dark:text-indigo-400 animate-spin"
                style={{ animationDuration: "3s" }}
                strokeWidth={1.5}
              />
            </div>
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2 bg-clip-text text-transparent bg-linear-to-r from-indigo-600 via-purple-500 to-pink-500">
          {flashcardsSteps.title}
        </h2>

        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 text-center mb-6 sm:mb-4">
          {flashcardsSteps.subtitle}
        </p>

        <div className="mb-6 sm:mb-4">
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
            <div
              className="h-full bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-300 ease-out relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
            </div>
          </div>
          <div className="flex justify-between mt-2 text-xs sm:text-sm">
            <span className="text-gray-600 dark:text-gray-400">Progress</span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {flashcardsSteps?.loadingSteps.map((step, index) => (
            <div
              key={index}
              className={`flex items-center gap-3 transition-all duration-300 ${
                index === currentStep
                  ? "opacity-100 scale-100"
                  : index < currentStep
                  ? "opacity-60 scale-95"
                  : "opacity-30 scale-95"
              }`}
            >
              <div
                className={`shrink-0 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
                  index < currentStep
                    ? "bg-linear-to-r from-green-400 to-green-500"
                    : index === currentStep
                    ? "bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 animate-pulse"
                    : "bg-gray-300 dark:bg-gray-600"
                }`}
              >
                {index < currentStep ? (
                  <Check
                    className="w-3 h-3 sm:w-4 sm:h-4 text-white"
                    strokeWidth={3}
                  />
                ) : (
                  <div
                    className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${
                      index === currentStep
                        ? "bg-white"
                        : "bg-gray-400 dark:bg-gray-500"
                    }`}
                  ></div>
                )}
              </div>
              <span
                className={`text-sm sm:text-base transition-all duration-300 ${
                  index === currentStep
                    ? "text-gray-900 dark:text-white font-semibold"
                    : index < currentStep
                    ? "text-gray-700 dark:text-gray-300"
                    : "text-gray-500 dark:text-gray-500"
                }`}
              >
                {step.text}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 sm:mt-4 pt-4 sm:pt-6 border-t border-gray-200 dark:border-gray-700">
          <p className="text-xs sm:text-sm text-center text-gray-600 dark:text-gray-400">
            Please wait while we create your personalized exam experience
          </p>
        </div>
      </div>

      <div className="mt-6 text-center">
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
          Powered by{" "}
          <span className="font-semibold bg-clip-text text-transparent bg-linear-to-r from-indigo-600 via-purple-500 to-pink-500">
            ScoreBoat
          </span>
        </p>
      </div>
    </div>
  );
};

export default ExamLoading;
