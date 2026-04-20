import { type FC, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CustomCardButton from "../../components/Cards/CustomCardButton";
import type { PublicCatalogItem, PublicSearchParams } from "../../types";
import Header from "../../components/ui/Header";
import BackButton from "../../components/ui/BackButton";
import RedirectingLoading from "../../components/ui/RedirectingLoading";
import Alert from "../../components/ui/Alert";
import { useAuth } from "../../hooks/useAuth";
import SearchInput from "../../components/Search/SearchInput";
import { useDebounce } from "../../hooks/useDebounce";
import { ApiError } from "../../utils/ApiError";
import Loader from "../../components/Loader/Loader";
import { usePublic } from "../../hooks/usePublic";
import EmptyStateIllustration from "../../components/ui/EmptyStateIllustration";
import { FileText } from "lucide-react";

const ExamSelectionPage: FC = () => {
  const location = useLocation();
  const { course } = location.state ?? {};
  const { addCourseAndExam, getMe } = useAuth();
  const { getActiveExams, publicExams, publicLoading } = usePublic();
  const navigate = useNavigate();
  const [selectedExam, setSelectedExam] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<PublicSearchParams>({
    courseId: course?.courseId,
    search: "",
    limit: 6,
  });

  const debouncedSearch = useDebounce(searchQuery, 500);

  const handleExamSelect = async (exam: PublicCatalogItem) => {
    if (!exam.examId) {
      setError("Please select exam.");
      return;
    }
    setSelectedExam(exam?.examId);
    if (!course) {
      setError("Please go back and select a course first to continue");
      return;
    }
    setError("");
    setIsRedirecting(true);
    try {
      const coursePayload = {
        courseId: course.courseId,
        title: course.courseName,
      };
      const examPayload = {
        examId: exam.examId,
        title: exam.title,
      };
      const response = await addCourseAndExam(coursePayload, examPayload);
      if (response.success) {
        await getMe();
        navigate(
          `/subject-selection?course=${encodeURIComponent(
            course,
          )}&exam=${encodeURIComponent(exam.title)}`,
          {
            state: {
              isBack: "back",
            },
          },
        );
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message || "Failed to add course and exam");
      } else {
        setError("Failed to add course and exam");
      }
    } finally {
      setIsRedirecting(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  useEffect(() => {
    setFilters((prev) => {
      if (prev.search === debouncedSearch) {
        return prev;
      }

      return {
        ...prev,
        search: debouncedSearch,
        limit: debouncedSearch ? undefined : 6,
      };
    });
  }, [debouncedSearch]);

  useEffect(() => {
    if (course) {
      getActiveExams(filters);
    }
  }, [course, filters, getActiveExams]);

  return (
    <div className="min-h-screen flex justify-center py-8">
      <div className="w-full max-w-5xl">
        <BackButton onClick={handleBack} title="Back to Select Profile" />

        <Header isColored title="Select Exam" />

        <SearchInput
          placeholder="search for the exam names"
          onChange={(e) => setSearchQuery(e.target.value)}
          value={searchQuery}
          onClear={() => {
            setFilters((prev) => {
              return {
                ...prev,
                limit: 6,
              };
            });
            setSearchQuery("");
          }}
        />

        <div className="my-10">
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
            {publicExams.length === 0 ? (
              <div className="mt-20">
                <EmptyStateIllustration
                  title="No exams available"
                  description="We couldn't find any exams matching your search"
                  icon={<FileText className="h-8 w-8" />}
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-4 md:gap-4">
                {publicExams.map((exam) => (
                  <CustomCardButton
                    key={exam._id}
                    item={exam}
                    isSelected={selectedExam === exam.examId}
                    onClick={() => handleExamSelect(exam)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {isRedirecting && selectedExam && (
          <RedirectingLoading label="Redirecting to subject selection..." />
        )}
      </div>
    </div>
  );
};

export default ExamSelectionPage;
