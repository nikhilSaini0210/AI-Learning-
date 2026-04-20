import { useEffect, useState, type FC } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/ui/Header";
import RedirectingLoading from "../../components/ui/RedirectingLoading";
import { type PublicCatalogItem } from "../../types";
import CustomCardButton from "../../components/Cards/CustomCardButton";
import Loader from "../../components/Loader/Loader";
import { usePublic } from "../../hooks/usePublic";
import EmptyStateIllustration from "../../components/ui/EmptyStateIllustration";
import { GraduationCap } from "lucide-react";

const StartTestPage: FC = () => {
  const navigate = useNavigate();
  const { getActiveCourses, publicLoading, publicCourses } = usePublic();
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleCourseSelect = (course: PublicCatalogItem) => {
    setSelectedCourse(course.courseId);
    setIsRedirecting(true);

    const normalizedCourse = course.courseId.trim();

    navigate(`/exam-selection?course=${encodeURIComponent(normalizedCourse)}`, {
      state: {
        course: {
          courseId: course.courseId,
          courseName: course.title,
        },
      },
    });
    setIsRedirecting(false);
  };

  useEffect(() => {
    getActiveCourses();
  }, [getActiveCourses]);

  return (
    <div className="min-h-screen flex justify-center py-8">
      <div className="w-full max-w-xl">
        <Header
          isColored
          title="Select Profile"
          subtitle="Choose the course you want to practice"
        />

        {publicLoading ? (
          <div className="mt-10">
            <Loader />
          </div>
        ) : (
          <>
            {publicCourses.length === 0 ? (
              <div className="mt-20">
                <EmptyStateIllustration
                  title="No courses available"
                  description="We couldn't find any courses matching your search"
                  icon={<GraduationCap className="h-8 w-8" />}
                />
              </div>
            ) : (
              <div className="mt-6 flex flex-col gap-4 sm:gap-6 items-center">
                {publicCourses.map((course) => (
                  <div key={course._id} className="w-full max-w-md">
                    <CustomCardButton
                      item={course}
                      isSelected={selectedCourse === course.courseId}
                      onClick={() => handleCourseSelect(course)}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {isRedirecting && selectedCourse && (
          <RedirectingLoading label="Redirecting to exam selection..." />
        )}
      </div>
    </div>
  );
};

export default StartTestPage;
