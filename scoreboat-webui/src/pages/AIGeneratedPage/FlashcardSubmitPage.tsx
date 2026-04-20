import { BookOpen, ChevronRight } from "lucide-react";
import { useState, type FC } from "react";
import BackButton from "../../components/ui/BackButton";
import Button from "../../components/ui/Button";
import { useNavigate, useSearchParams } from "react-router-dom";
import RedirectingLoading from "../../components/ui/RedirectingLoading";

const FlashcardSubmitPage: FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isRedirecting, setIsRedirecting] = useState(false);

  const course = searchParams.get("course") ?? "";
  const exam = searchParams.get("exam") ?? "";
  const subjectsRaw = searchParams.get("subjects") ?? "";

  const handleTakeExam = () => {
    setIsRedirecting(true);
    setTimeout(() => {
      navigate(
        `/test-instructions?course=${encodeURIComponent(
          course
        )}&exam=${encodeURIComponent(exam)}&subjects=${encodeURIComponent(
          subjectsRaw
        )}&mode=${encodeURIComponent("take_exam")}`,
        { replace: true }
      );
      setIsRedirecting(false);
    }, 600);
  };

  const handlePrepTest = () => {
    setIsRedirecting(true);
    setTimeout(() => {
      navigate(
        `/test-instructions?course=${encodeURIComponent(
          course
        )}&exam=${encodeURIComponent(exam)}&subjects=${encodeURIComponent(
          subjectsRaw
        )}&mode=${encodeURIComponent("prep_test")}`,
        { replace: true }
      );
      setIsRedirecting(false);
    }, 600);
  };

  const handleBack = () => {
    navigate("/subject-selection", { replace: true });
  };

  return (
    <div className="min-h-[calc(100vh-8rem)]">
      <div className="max-w-7xl mx-auto py-4 sm:py-6">
        <BackButton title="Back to Select Subject" onClick={handleBack} />

        <div className="flex items-center justify-center sm:block min-h-[calc(100vh-12rem)]">
          <div
            className="relative rounded-3xl shadow-2xl overflow-hidden
            w-full max-w-sm sm:max-w-none
            bg-linear-to-br from-white via-indigo-50 to-purple-50
            dark:bg-linear-to-br dark:from-slate-800 dark:via-slate-900 dark:to-black"
          >
            <div className="relative z-10 p-8 sm:p-12 md:p-16 text-center">
              <div className="mb-10">
                <div
                  className="inline-flex items-center justify-center w-24 h-24 sm:w-32 sm:h-32 rounded-full
                bg-white/30 dark:bg-white/10 backdrop-blur-md shadow-2xl border border-white/30"
                >
                  <BookOpen className="w-12 h-12 sm:w-16 sm:h-16 animate-pulse text-black dark:text-white" />
                </div>
              </div>

              <h1
                className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6
              text-gray-900 dark:text-white"
              >
                Ready to Begin?
              </h1>

              <p
                className="text-lg sm:text-xl max-w-2xl mx-auto mb-10
              text-gray-600 dark:text-gray-400 leading-relaxed"
              >
                You've mastered the material.
                <br />
                Now let's see what you've learned!
              </p>

              <div
                className="
                flex flex-col
                gap-4
                mb-10

                sm:flex-row
                sm:justify-center
                sm:gap-6
            "
              >
                <Button
                  onClick={handleTakeExam}
                  className="
                group
                w-full sm:w-auto

                text-white
                bg-linear-to-r from-blue-500/90 to-blue-600/90
                hover:from-blue-600 hover:to-blue-700
                shadow-blue-500/200

                rounded-full
                px-6 py-3
                transition-all duration-200
                hover:-translate-y-1 hover:scale-105

                border-0 outline-none ring-0 shadow-none
                focus:outline-none focus:ring-0
                focus-visible:outline-none
                focus-visible:ring-0 focus-visible:ring-offset-0
                "
                >
                  <span className="flex items-center justify-center gap-3">
                    Start Take Exam
                    <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Button>
                <Button
                  onClick={handlePrepTest}
                  className="
                group
                w-full sm:w-auto

                 text-white
                  bg-linear-to-r from-slate-700/90 to-slate-800/90
               hover:from-slate-800 hover:to-slate-900
                 shadow-slate-500/20

                rounded-full
                px-6 py-3
                transition-all duration-200
                hover:-translate-y-1 hover:scale-105

                border-0 outline-none ring-0 shadow-none
                focus:outline-none focus:ring-0
                focus-visible:outline-none
                focus-visible:ring-0 focus-visible:ring-offset-0
                "
                >
                  <span className="flex items-center justify-center gap-3">
                    Start Mock Test
                    <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {isRedirecting && (
          <RedirectingLoading label="Redirecting to instructions..." />
        )}
      </div>
    </div>
  );
};

export default FlashcardSubmitPage;
