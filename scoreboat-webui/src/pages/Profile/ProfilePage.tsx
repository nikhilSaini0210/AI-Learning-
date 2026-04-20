import { useEffect, useState } from "react";
import { Bookmark, GraduationCap, FileText } from "lucide-react";
import Header from "../../components/ui/Header";
import ActionCard from "../../components/Profile/ActionCard";
import { useAuth } from "../../hooks/useAuth";
import type {
  AddCourse,
  AddExam,
  PublicCatalogItem,
  VerificationModalValue,
} from "../../types";
import { useBookmark } from "../../hooks/useBookmark";
import SelectModal from "../../components/Modal/SelectModal";
import FullscreenLoader from "../../components/Loader/FullscreenLoader";
import { useNavigate } from "react-router-dom";
// import VerifyAlert from "../../components/ui/VerifyAlert";
import { usePublic } from "../../hooks/usePublic";
import ChangePasswordModal from "../../components/Profile/ChangePasswordModal";
import BookmarksSection from "../../components/Profile/BookmarksSection";
import AccountInformation from "../../components/Profile/AccountInformation";
import VerificationModal from "../../components/Profile/VerificationModal";
import ManagePayments from "../../components/Profile/ManagePayments";
import ManageSubscription from "../../components/Profile/ManageSubscription";
import ManageProfile from "../../components/Profile/ManageProfile";

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { userInfo, addCourseAndExam, getMe } = useAuth();
  const { getAllBookmarks, bookmarkPagination, bookmarks, resetBookmarks } =
    useBookmark();
  const {
    getActiveCourses,
    publicCourses,
    publicLoading,
    publicExams,
    getActiveExams,
  } = usePublic();
  const [openChange, setOpenChange] = useState<boolean>(false);
  const [updateLoading, setUpdateLoading] = useState<boolean>(false);
  const [modalOpen, setModalOpen] = useState({
    isOpen: false,
    type: "" as "course" | "exam" | "",
  });
  const [selectedCourse, setSelectedCourse] = useState<AddCourse | null>(
    userInfo?.user?.course ?? null,
  );
  const [selectedExam, setSelectedExam] = useState<AddExam | null>(
    userInfo?.user?.exam ?? null,
  );
  const [isVerificationModal, setIsVerificationModal] =
    useState<VerificationModalValue | null>(null);

  const handleSelectCourse = async (item: PublicCatalogItem) => {
    setSelectedCourse({
      courseId: item.courseId,
      title: item.title,
    });
    setTimeout(() => {
      setModalOpen({ isOpen: true, type: "exam" });
    }, 100);
    await getActiveExams({ courseId: item.courseId });
  };

  const handleSelectExam = async (item: PublicCatalogItem) => {
    if (!item?.examId) return;
    setSelectedExam({
      examId: item?.examId,
      title: item.title,
    });

    if (selectedCourse) {
      setUpdateLoading(true);
      try {
        const coursePayload = {
          courseId: selectedCourse.courseId,
          title: selectedCourse.title,
        };
        const examPayload = {
          examId: item.examId,
          title: item.title,
        };
        const response = await addCourseAndExam(coursePayload, examPayload);
        if (response.success) {
          await getMe();
        }
      } catch (error) {
        console.error("Failed to add course and exam:", error);
      } finally {
        setUpdateLoading(false);
      }
    }
    setModalOpen({ isOpen: false, type: "" });
  };

  const handleActionCard = async (type: string) => {
    switch (type) {
      case "course":
        setModalOpen({ isOpen: true, type: "course" });
        await getActiveCourses();
        break;
      case "exam":
        setModalOpen({ isOpen: true, type: "exam" });
        if (selectedCourse) {
          await getActiveExams({ courseId: selectedCourse.courseId });
        }
        break;
      case "bookmarks":
        if (!userInfo?.user?.isVerified && !userInfo?.user?.isMobileVerified) {
          return;
        }
        resetBookmarks();
        navigate("/view-bookmarks");
        break;
      default:
        setModalOpen({ isOpen: false, type: "" });
        break;
    }
  };

  const onUpgradePlan = () => {
    navigate("/upgrade");
  };

  useEffect(() => {
    if (userInfo?.user?.isVerified || userInfo?.user?.isMobileVerified) {
      getAllBookmarks();
    }
  }, [getAllBookmarks, userInfo]);

  return (
    <>
      <div className="min-h-screen">
        {/* {userInfo?.user?.email && !userInfo?.user?.isVerified && (
          <VerifyAlert />
        )} */}
        <div className="mx-auto max-w-6xl space-y-8 py-4 sm:py-8">
          <Header
            title="Profile Settings"
            subtitle="Manage your personal information and preferences"
          />

          {userInfo?.user && (
            <ManageProfile
              user={userInfo?.user}
              onChangePassword={(isChange: boolean) => setOpenChange(isChange)}
              onAddEmail={() =>
                setIsVerificationModal({ isOpen: true, type: "email" })
              }
              onAddMobile={() =>
                setIsVerificationModal({ isOpen: true, type: "mobile" })
              }
              onVerifyEmail={() => {
                setIsVerificationModal({ isOpen: true, type: "email" });
              }}
              onVerifyMobile={() =>
                setIsVerificationModal({ isOpen: true, type: "mobile" })
              }
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="opacity-0 animate-slide-up delay-200">
              <ActionCard
                icon={GraduationCap}
                title={selectedCourse ? "Change Course" : "Add Course"}
                description={
                  selectedCourse
                    ? "Switch to a different course"
                    : "Add a course"
                }
                value={selectedCourse?.title ?? ""}
                onClick={() => handleActionCard("course")}
              />
            </div>

            <div className="opacity-0 animate-slide-up delay-300">
              <ActionCard
                icon={FileText}
                title={selectedExam ? "Change Exam" : "Add Exam"}
                description={
                  selectedExam ? "Select a different exam" : "Add a exam"
                }
                value={selectedExam?.title ?? ""}
                onClick={() => handleActionCard("exam")}
              />
            </div>

            <div className="opacity-0 animate-slide-up delay-500 md:col-span-2 lg:col-span-1">
              <ActionCard
                icon={Bookmark}
                title="View Bookmarks"
                description={
                  bookmarks.length === 0
                    ? "Add to bookmarks first."
                    : "Access your saved study material"
                }
                badge={
                  bookmarkPagination?.total === 0
                    ? null
                    : bookmarkPagination?.total
                }
                onClick={() => handleActionCard("bookmarks")}
              />
            </div>
          </div>

          {userInfo?.subscription && (
            <ManageSubscription
              subscription={userInfo.subscription}
              onUpgradePlan={onUpgradePlan}
            />
          )}

          {userInfo?.user && (
            <ManagePayments
              user={userInfo?.user}
              onUpgradePlan={onUpgradePlan}
            />
          )}

          {userInfo?.user && <AccountInformation user={userInfo?.user} />}

          {bookmarks.length > 0 && (
            <BookmarksSection
              bookmarkPagination={bookmarkPagination}
              bookmarks={bookmarks}
              handleActionCard={handleActionCard}
            />
          )}
        </div>
        <SelectModal
          isOpen={modalOpen.isOpen}
          onClose={() => {
            setModalOpen({ isOpen: false, type: "" });
          }}
          items={modalOpen.type === "course" ? publicCourses : publicExams}
          onSelectItem={(item) => {
            if (modalOpen.type === "course") {
              handleSelectCourse(item);
            } else if (modalOpen.type === "exam") {
              handleSelectExam(item);
            }
          }}
          currentItem={
            modalOpen.type === "course"
              ? publicCourses.find(
                  (c) => c.courseId === selectedCourse?.courseId,
                ) || null
              : publicExams.find((e) => e.examId === selectedExam?.examId) ||
                null
          }
          header={modalOpen.type === "course" ? "Change Course" : "Select Exam"}
          icon={modalOpen.type === "course" ? GraduationCap : FileText}
          loading={publicLoading}
        />
      </div>
      <FullscreenLoader isLoading={updateLoading} message="updating..." />

      <ChangePasswordModal
        open={openChange}
        onClose={() => setOpenChange(false)}
      />

      <VerificationModal
        open={isVerificationModal?.isOpen ?? false}
        type={isVerificationModal?.type}
        onClose={() => setIsVerificationModal(null)}
      />
    </>
  );
};

export default ProfilePage;
