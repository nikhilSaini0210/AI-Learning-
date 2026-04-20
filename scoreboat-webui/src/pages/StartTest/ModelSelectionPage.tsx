import { useEffect, useState, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import BackButton from "../../components/ui/BackButton";
import Header from "../../components/ui/Header";
import type { AIFlashcardPayload, PublicCatalogItem } from "../../types";
import ModeCard from "../../components/Cards/ModeCard";
import Alert from "../../components/ui/Alert";
import RedirectingLoading from "../../components/ui/RedirectingLoading";
import { useAI } from "../../hooks/useAI";
import { useExam } from "../../hooks/useExam";
import { ApiError } from "../../utils/ApiError";
import { usePublic } from "../../hooks/usePublic";
import Loader from "../../components/Loader/Loader";
import EmptyStateIllustration from "../../components/ui/EmptyStateIllustration";
import { BringToFront } from "lucide-react";
import { getErrorText } from "../../utils/errorUtils";
import { useAuth } from "../../hooks/useAuth";

const ModelSelectionPage: FC = () => {
  const [searchParams] = useSearchParams();
  const { generateAIFlashcards, clearQuestion } = useAI();
  const { checkEligibility } = useExam();
  const { getMe, userInfo } = useAuth();
  const { publicLoading, publicModes, getActiveModes } = usePublic();

  const course = searchParams.get("course") ?? "";
  const exam = searchParams.get("exam") ?? "";
  const subject = searchParams.get("subject") ?? "";
  const navigate = useNavigate();
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState("");

  const handleBack = () => {
    navigate(-1);
  };

  const handleCheckEligibility = async (normalizedMode: string) => {
    setIsRedirecting(true);
    try {
      const response = await checkEligibility(normalizedMode);
      if (response?.success && response?.data?.eligible) {
        if (normalizedMode === "flashcards") {
          const payload: AIFlashcardPayload = {
            exam: exam,
            subject: subject,
            topic: `${exam} ${subject}`.trim(),
            batchSize: Math.min(
              20,
              userInfo?.subscription?.flashCardsRemainingThisWeek || 20,
            ),
            isNewContext: true,
            isSave: true,
          };
          navigate(
            `/flashcards?course=${encodeURIComponent(
              course,
            )}&exam=${encodeURIComponent(exam)}&subject=${encodeURIComponent(
              subject,
            )}&mode=${normalizedMode}`,
          );
          await generateAIFlashcards(payload);
          await getMe();
        } else {
          handleNavigate(normalizedMode);
        }
      } else {
        if (response?.data?.reason) {
          const errMsg = getErrorText(response?.data?.reason);
          setError(errMsg);
        } else {
          setError("Something went wrong. Please try again.");
        }
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error?.message ?? "Something went wrong. Please try again.");
        return;
      }
      setError("Something went wrong. Please try again.");
    } finally {
      setIsRedirecting(false);
    }
  };

  const handleNavigate = (nm: string) => {
    navigate(
      `/test-instructions?course=${encodeURIComponent(
        course,
      )}&exam=${encodeURIComponent(exam)}&subject=${encodeURIComponent(
        subject,
      )}&mode=${nm}`,
    );
  };

  const handleModeSelect = async (mode: PublicCatalogItem) => {
    if (!mode.modeId) return;

    const normalizedMode = mode?.modeId.trim();
    setSelectedMode(normalizedMode);
    if (!course || !exam || !subject) {
      setError(
        "Please go back and select a course, exam and subject first to continue",
      );
      return;
    }

    setError("");
    setIsRedirecting(true);
    clearQuestion();

    switch (normalizedMode) {
      case "flashcards": {
        await handleCheckEligibility(normalizedMode);
        break;
      }
      case "take_exam":
        await handleCheckEligibility(normalizedMode);
        break;
      case "prep_test":
        await handleCheckEligibility(normalizedMode);
        break;
      default:
        break;
    }
    setIsRedirecting(false);
  };

  useEffect(() => {
    getActiveModes();
  }, [getActiveModes]);

  return (
    <div className="min-h-[calc(100vh-8rem)]">
      <div className="max-w-180 mx-auto py-8 sm:py-12 -mt-4">
        <BackButton onClick={handleBack} title="Back to Select Subject" />

        <Header
          isColored
          title="Select Mode"
          subtitle={`Choose how you want to practice`}
        />

        <div className="mb-10">
          {error && (
            <Alert type="error" message={error} onClose={() => setError("")} />
          )}
        </div>

        {publicLoading ? (
          <div className="mt-10">
            <Loader />
          </div>
        ) : (
          <>
            {publicModes.length === 0 ? (
              <div className="mt-20">
                <EmptyStateIllustration
                  title="No modes available"
                  description="We couldn't find any modes matching your search"
                  icon={<BringToFront className="h-8 w-8" />}
                />
              </div>
            ) : (
              <div className="space-y-6 mb-12">
                {publicModes.map((mode) => (
                  <ModeCard
                    key={mode._id}
                    type={mode.modeId ?? ""}
                    title={mode.title}
                    onClick={() => handleModeSelect(mode)}
                    description={mode?.description ?? ""}
                  />
                ))}
              </div>
            )}
          </>
        )}

        <div className="mb-10">
          {isRedirecting && selectedMode && (
            <RedirectingLoading
              label={`Redirecting to ${
                selectedMode === "flashcards" ? "flashcards" : "instructions"
              }...`}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelSelectionPage;
