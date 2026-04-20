import { useCallback, useEffect, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import BackButton from "../../components/ui/BackButton";
import FlashCardInterface from "../../components/FlashCards/FlashCardInterface";
import { useAI } from "../../hooks/useAI";
import ExamLoading from "../../components/Loader/ExamLoading";
import EmptyState from "../../components/ui/EmptyState";
import { flashcardLoadingSteps } from "../../utils/sda";
import { useBookmark } from "../../hooks/useBookmark";
import { storageService } from "../../services/storage.service";
import ErrorState from "../../components/ui/ErrorState";
import { useAuth } from "../../hooks/useAuth";
import type { AIFlashcardPayload } from "../../types";

const FlashCardsPage: FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { getAllBookmarks } = useBookmark();
  const { getMe, userInfo } = useAuth();

  const course = searchParams.get("course") ?? "";
  const exam = searchParams.get("exam") ?? "";
  const subjectsRaw = searchParams.get("subjects") ?? "";
  const { flashcardLoading, error, flashcards, generateAIFlashcards } = useAI();

  const gotoEnd = useCallback((): void => {
    storageService.removeItemFromStorage("ai_flashcards");
    navigate(
      `/flashcard-end?course=${encodeURIComponent(
        course,
      )}&exam=${encodeURIComponent(exam)}&subjects=${encodeURIComponent(
        subjectsRaw,
      )}`,
      {
        replace: true,
      },
    );
  }, [course, exam, navigate, subjectsRaw]);

  const handleBack = () => {
    storageService.removeItemFromStorage("ai_flashcards");
    navigate(
      `/mode-selection?course=${encodeURIComponent(
        course,
      )}&exam=${encodeURIComponent(
        exam,
      )}&subject=${encodeURIComponent(subjectsRaw)}`,
      { replace: true },
    );
  };

  const handleRetry = useCallback(async () => {
    const payload: AIFlashcardPayload = {
      exam: exam,
      subject: subjectsRaw,
      topic: `${exam} ${subjectsRaw}`.trim(),
      batchSize: Math.min(
        20,
        userInfo?.subscription?.flashCardsRemainingThisWeek || 20,
      ),
      isNewContext: true,
      isSave: true,
    };
    await generateAIFlashcards(payload);
    await getMe();
  }, [
    exam,
    generateAIFlashcards,
    getMe,
    subjectsRaw,
    userInfo?.subscription?.flashCardsRemainingThisWeek,
  ]);

  useEffect(() => {
    getAllBookmarks();
  }, [getAllBookmarks]);

  useEffect(() => {
    const handlePageHide = () => {
      const data = localStorage.getItem("ai_flashcards");
      if (data) {
        sessionStorage.setItem("ai_flashcards_backup", data);
      }
      localStorage.removeItem("ai_flashcards");
    };

    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, []);

  useEffect(() => {
    return () => {
      sessionStorage.removeItem("ai_flashcards_backup");
      localStorage.removeItem("ai_flashcards");
    };
  }, []);

  return (
    <div className="min-h-[calc(100vh-8rem)]">
      {flashcardLoading ? (
        <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
          <ExamLoading flashcardsSteps={flashcardLoadingSteps} />
        </div>
      ) : (
        <div className="max-w-5xl mx-auto py-8 sm:py-10 -mt-4">
          {error ? (
            <div className="mb-10">
              <ErrorState
                heading="Flashcard Generation Failed."
                message={error ?? "Unable to fetch flashcards. Please try again."}
                onRetry={handleRetry}
                fullHeight={true}
              />
            </div>
          ) : flashcards.length > 0 ? (
            <>
              <BackButton title="Back to Select Mode" onClick={handleBack} />
              <FlashCardInterface
                flashcards={flashcards ?? []}
                gotoEnd={gotoEnd}
              />
            </>
          ) : (
            <EmptyState
              title="No Flashcards Found"
              description="We couldn't generate flashcards for this selection. Please try again or change your options."
            />
          )}
        </div>
      )}
    </div>
  );
};

export default FlashCardsPage;
