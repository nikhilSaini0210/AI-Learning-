import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { formatDateUTC } from "../../utils/formatted";
import { Calendar, FileText, GraduationCap } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { useAdmin } from "../../hooks/useAdmin";
import Loader from "../../components/ui/Loader";
import BackButton from "../../components/ui/BackButton";
import StatusModal from "../../components/ui/StatusModal";
import type { Exam, Message, ModalStatus, UpdatePayload } from "../../types";
import { ApiError } from "../../../utils/ApiError";
import { getGradient } from "../../utils/sbs";
import EmptyState from "../../components/ui/EmptyState";
import UniversalEntityCard from "../../components/ui/UniversalEntityCard";
import UniversalDetailsCard from "../../components/ui/UniversalDetailsCard";
import UniversalActionButton from "../../components/ui/UniversalActionButton";
import AddExam from "../../components/course/AddExam";
import UniversalDeleteModal from "../../components/ui/UniversalDeleteModal";
import UniversalUpdateModal from "../../components/ui/UniversalUpdateModal";

const CourseDetailView: FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { courseId, title, subtitle } =
    (location.state as { courseId: string; title: string; subtitle: string }) ||
    {};
  const {
    course,
    getCourseById,
    loading,
    deleteCourse,
    deleteExam,
    updateCourse,
  } = useAdmin();
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [showAddExam, setShowAddExam] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [modalDelete, setModalDelete] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [showEdit, setShowEdit] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const onClose = () => {
    if (msg?.isNavigate) {
      navigate("/admin/courses", { replace: true });
    }
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const onDelete = () => {
    setModalType({
      isOpen: true,
      type: "danger",
    });
  };

  const onModalClose = () => {
    setShowAddExam(false);
  };

  const onCLoseDeleteModal = () => {
    setSelectedExam(null);
    setMsg(null);
    setModalDelete({
      isOpen: false,
      type: null,
    });
  };

  const handleDeleteCourse = async () => {
    if (!courseId) {
      setMsg({
        type: "error",
        text: "Course not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteCourse(courseId);
      setMsg({
        type: "success",
        text: "Course deleted successfully.",
        isNavigate: true,
      });
      setModalType({
        isOpen: true,
        type: "success",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Unable to delete course. Please try again later.",
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalType({
        isOpen: true,
        type: "error",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExamClick = (exam: Exam) => {
    navigate(`/admin/exam-details/${exam._id}`, {
      state: {
        examId: exam._id,
        title: exam.title,
        subtitle: exam.examId,
      },
    });
  };

  const handleDeleteExam = (exam: Exam) => {
    setSelectedExam(exam);
    setModalDelete({
      isOpen: true,
      type: "danger",
    });
  };

  const handleDelete = async () => {
    if (!selectedExam) {
      setMsg({
        type: "error",
        text: "Please select Exam.",
      });
      setModalDelete({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteExam(selectedExam._id);
      await getCourseById(courseId);
      setMsg({
        type: "success",
        text: "Exam deleted successfully.",
      });
      setModalDelete({
        isOpen: true,
        type: "success",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Unable to delete exam. Please try again later.",
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalDelete({
        isOpen: true,
        type: "error",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleUpdate = async (data: UpdatePayload) => {
    if (!course) {
      setMsg({
        type: "error",
        text: "Course not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setUpdateLoading(true);
    try {
      await updateCourse(course?._id, data);
      await getCourseById(course._id);
      setMsg({
        type: "success",
        text: "Course updated successfully.",
      });
      setModalType({
        isOpen: true,
        type: "success",
      });
      setShowEdit(false);
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Unable to update course. Please try again later.",
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalType({
        isOpen: true,
        type: "error",
      });
    } finally {
      setUpdateLoading(false);
    }
  };

  useEffect(() => {
    if (courseId) {
      getCourseById(courseId);
    }
  }, [getCourseById, courseId]);

  return (
    <>
      <div className="max-w-8xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
          <div
            className={`bg-linear-to-r ${getGradient(
              "purple"
            )} px-6 py-6 text-white rounded-t-2xl relative`}
          >
            <div className="flex items-center justify-between mb-4">
              <BackButton title="Back" />
              <UniversalActionButton
                editTitle="Edit Course"
                onEdit={() => setShowEdit(true)}
                deleteTitle="Delete Course"
                onDelete={onDelete}
              />
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>

              <div>
                <h2 className="text-2xl font-bold">{course?.title ?? title}</h2>
                <p className="text-purple-100 text-sm">
                  Course ID: {subtitle || course?.courseId}
                </p>
              </div>
            </div>

            {course && (
              <Badge variant={course.isActive ? "success" : "danger"}>
                {course.isActive ? "Active" : "Inactive"}
              </Badge>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
              <Loader size="md" text="Loading course details..." />
            </div>
          ) : (
            <>
              <div className="p-6">
                {course ? (
                  <UniversalDetailsCard
                    title="Course Details"
                    details={[
                      { label: "Course ID", value: course.courseId },
                      { label: "Database ID", value: course._id },
                      {
                        label: "Status",
                        value: course.isActive ? "Active" : "Inactive",
                      },
                      {
                        label: "Created At",
                        value: formatDateUTC(course.createdAt),
                        icon: <Calendar className="w-4 h-4" />,
                      },
                      {
                        label: "Updated At",
                        value: formatDateUTC(course.updatedAt),
                        icon: <Calendar className="w-4 h-4" />,
                      },
                    ]}
                  />
                ) : (
                  <EmptyState
                    icon={GraduationCap}
                    iconColor="text-purple-600 dark:text-purple-300"
                    title="No Course Details Found"
                    description="This course doesn't have any details available yet."
                  />
                )}
              </div>

              {course && (
                <div className="p-6">
                  <Card className="mb-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Exams in this Course
                      </h3>

                      <Button
                        variant="primary"
                        onClick={() => setShowAddExam(true)}
                      >
                        + Add Exam
                      </Button>
                    </div>

                    {course.exams.length === 0 ? (
                      <EmptyState
                        icon={FileText}
                        iconColor="text-orange-600 dark:text-orange-300"
                        title="No Exams Found"
                        description="This course doesn't have any exams added yet."
                      />
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {course.exams.map((exam) => (
                          <UniversalEntityCard
                            key={exam._id}
                            data={exam}
                            title={exam.title}
                            idLabel="Exam ID"
                            idValue={exam.examId}
                            createdAt={exam.createdAt}
                            updatedAt={exam.updatedAt}
                            isActive={exam.isActive}
                            icon={FileText}
                            iconBgColor="bg-orange-200 dark:bg-orange-900"
                            iconColor="text-orange-600 dark:text-orange-300"
                            onClick={handleExamClick}
                            onDelete={handleDeleteExam}
                            deleted={exam}
                          />
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <StatusModal
        isOpen={modalType.isOpen}
        onClose={onClose}
        type={modalType.type}
        loading={deleteLoading}
        title={
          modalType.type === "error"
            ? "Oops!"
            : modalType.type === "success"
            ? "Success!"
            : `Delete ${course?.title}?`
        }
        message={
          modalType.type === "error" || modalType.type === "success"
            ? msg?.text ?? ""
            : "Are you sure you want to delete this course? This action cannot be undone."
        }
        confirmText={modalType.type === "danger" ? "Delete" : "OK"}
        cancelText={modalType.type === "danger" ? "Cancel" : ""}
        onConfirm={modalType.type === "danger" ? handleDeleteCourse : onClose}
      />

      <AddExam
        isModalOpen={showAddExam}
        onModalClose={onModalClose}
        course={course}
      />
      <UniversalDeleteModal
        modalType={modalDelete}
        handleDelete={handleDelete}
        onClose={onCLoseDeleteModal}
        msg={msg}
        loading={deleteLoading}
        message="Are you sure you want to delete this exam? This action cannot be undone."
        title={selectedExam?.title}
      />
      <UniversalUpdateModal
        key={courseId + showEdit}
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        modalTitle="Edit Course"
        nameLabel="Course Name"
        defaultTitle={course ? course.title : ""}
        defaultStatus={course ? course.isActive : false}
        onSubmit={handleUpdate}
        loading={updateLoading}
      />
    </>
  );
};

export default CourseDetailView;
