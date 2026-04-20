import { type FC, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CustomCardButton from "../../components/Cards/CustomCardButton";
import type { PublicCatalogItem } from "../../types";
import Header from "../../components/ui/Header";
import RedirectingLoading from "../../components/ui/RedirectingLoading";
import Alert from "../../components/ui/Alert";
import { useAuth } from "../../hooks/useAuth";
import BackButton from "../../components/ui/BackButton";
import { usePublic } from "../../hooks/usePublic";
import Loader from "../../components/Loader/Loader";
import EmptyStateIllustration from "../../components/ui/EmptyStateIllustration";
import { BookOpen } from "lucide-react";
import SubscriptionModal from "../../components/Modal/SubscriptionModal";

type SubjectLocationState = {
  from?: string;
  isBack?: string;
};

const SubjectSelectionPage: FC = () => {
  const location = useLocation();
  const { isBack, from } = (location.state as SubjectLocationState) || {};
  const { userInfo } = useAuth();
  const { getActiveSubjects, publicSubjects, publicLoading } = usePublic();
  const navigate = useNavigate();

  const user = userInfo?.user;
  const [selectedSubject, setSelectedSubject] =
    useState<PublicCatalogItem | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(from === "plan");

  const handleBack = () => {
    navigate(-1);
  };

  const handleHide = () => {
    setIsOpen(false);
  };

  const onSubscribe = () => {
    setIsOpen(false);
    navigate("/upgrade");
  };

  const handleSubjectSelect = (subject: PublicCatalogItem) => {
    if (!user?.course || !user.exam) {
      setError(
        "Please go back and select course and an exam first to continue",
      );
      return;
    }
    setError("");
    setSelectedSubject(subject);
    setIsRedirecting(true);
    navigate(
      `/mode-selection?course=${encodeURIComponent(
        user.course.title,
      )}&exam=${encodeURIComponent(
        user.exam.title,
      )}&subject=${encodeURIComponent(subject.title)}`,
    );
    setIsRedirecting(false);
  };

  useEffect(() => {
    if (user?.course.courseId && user?.exam.examId) {
      getActiveSubjects({
        courseId: user?.course.courseId,
        examId: user?.exam.examId,
      });
    }
  }, [getActiveSubjects, user?.course.courseId, user?.exam.examId]);

  return (
    <>
      <div className="min-h-[calc(100vh-8rem)]">
        <div className="max-w-5xl mx-auto py-8 sm:py-12">
          {isBack === "back" && (
            <BackButton title="Back to Select Exam" onClick={handleBack} />
          )}
          <Header
            isColored
            title="Select Subject"
            subtitle={`Choose a subject for ${user?.exam.title}`}
          />

          <div className="mb-10">
            {error && (
              <Alert
                type="error"
                message={error}
                onClose={() => setError("")}
              />
            )}
          </div>

          {publicLoading ? (
            <div className="mt-10">
              <Loader />
            </div>
          ) : (
            <>
              {publicSubjects.length === 0 ? (
                <div className="mt-20">
                  <EmptyStateIllustration
                    title="No subjects available"
                    description="We couldn't find any subjects matching your search"
                    icon={<BookOpen className="h-8 w-8" />}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {publicSubjects.map((subject) => (
                    <CustomCardButton
                      key={subject._id}
                      item={subject}
                      isSelected={
                        selectedSubject?.subjectId === subject.subjectId
                      }
                      onClick={() => handleSubjectSelect(subject)}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {isRedirecting && selectedSubject && (
            <RedirectingLoading label="Redirecting to mode selection..." />
          )}
        </div>
      </div>
      <SubscriptionModal
        isOpen={isOpen}
        onClose={handleHide}
        onContinue={onSubscribe}
      />
    </>
  );
};

export default SubjectSelectionPage;
