import { BookOpen, Calendar, FileText } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { useEffect, useState, type FC } from "react";
import { formatDateUTC } from "../../utils/formatted";
import { useLocation, useNavigate } from "react-router-dom";
import BackButton from "../../components/ui/BackButton";
import Loader from "../../components/ui/Loader";
import { useAdmin } from "../../hooks/useAdmin";
import StatusModal from "../../components/ui/StatusModal";
import type { Message, ModalStatus, Subject, UpdatePayload } from "../../types";
import { ApiError } from "../../../utils/ApiError";
import { getGradient } from "../../utils/sbs";
import UniversalEntityCard from "../../components/ui/UniversalEntityCard";
import UniversalActionButton from "../../components/ui/UniversalActionButton";
import EmptyState from "../../components/ui/EmptyState";
import UniversalDetailsCard from "../../components/ui/UniversalDetailsCard";
import AddSubject from "../../components/exam/AddSubject";
import UniversalDeleteModal from "../../components/ui/UniversalDeleteModal";
import UniversalUpdateModal from "../../components/ui/UniversalUpdateModal";

const ExamDetailView: FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { examId, title, subtitle } =
    (location.state as { examId: string; title: string; subtitle: string }) ||
    {};

  const { exam, getExamById, loading, deleteExam, deleteSubject, updateExam } =
    useAdmin();
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [modalDelete, setModalDelete] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [showEdit, setShowEdit] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const onClose = () => {
    if (msg?.isNavigate) {
      navigate("/admin/exams", { replace: true });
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

  const onCLoseDeleteModal = () => {
    setSelectedSubject(null);
    setMsg(null);
    setModalDelete({
      isOpen: false,
      type: null,
    });
  };

  const handleSubjectClick = (subject: Subject) => {
    navigate(`/admin/subject-details/${subject._id}`, {
      state: {
        subjectId: subject._id,
        title: subject.title,
        subtitle: subject.subjectId,
      },
    });
  };

  const handleDeleteSubject = (subject: Subject) => {
    setSelectedSubject(subject);
    setModalDelete({
      isOpen: true,
      type: "danger",
    });
  };

  const handleDeleteExam = async () => {
    if (!examId) {
      setMsg({
        type: "error",
        text: "Exam not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteExam(examId);
      setMsg({
        type: "success",
        text: "Exam deleted successfully.",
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
            error.message ?? "Unable to delete exam. Please try again later.",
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

  const handleDelete = async () => {
    if (!selectedSubject) {
      setMsg({
        type: "error",
        text: "Subject not found.",
      });
      setModalDelete({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteSubject(selectedSubject._id);
      await getExamById(examId);
      setMsg({
        type: "success",
        text: "Subject deleted successfully.",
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
            error.message ??
            "Unable to delete subject. Please try again later.",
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
    if (!exam) {
      setMsg({
        type: "error",
        text: "Exam not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setUpdateLoading(true);
    try {
      await updateExam(exam?._id, data);
      await getExamById(exam._id);
      setMsg({
        type: "success",
        text: "Exam updated successfully.",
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
            error.message ?? "Unable to update exam. Please try again later.",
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
    if (examId) {
      getExamById(examId);
    }
  }, [getExamById, examId]);

  return (
    <>
      <div className="max-w-8xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
          <div
            className={`bg-linear-to-r ${getGradient(
              "orange"
            )} px-6 py-6 text-white rounded-t-2xl relative`}
          >
            <div className="flex items-center justify-between mb-4">
              <BackButton title="Back" />
              <UniversalActionButton
                editTitle="Edit Exam"
                onEdit={() => setShowEdit(true)}
                deleteTitle="Delete Exam"
                onDelete={onDelete}
              />
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{exam?.title ?? title}</h2>
                <p className="text-green-100 text-sm">
                  Course ID: {subtitle || exam?.examId}
                </p>
              </div>
            </div>
            {exam && (
              <div className="flex gap-2">
                <Badge variant={exam.isActive ? "success" : "danger"}>
                  {exam.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
              <Loader size="md" text="Loading exam details..." />
            </div>
          ) : (
            <>
              <div className="p-6">
                {exam ? (
                  <UniversalDetailsCard
                    title="Exam Details"
                    details={[
                      { label: "Exam ID", value: exam.examId },
                      { label: "Course ID", value: exam.courseId },
                      { label: "Database ID", value: exam._id },
                      {
                        label: "Status",
                        value: exam.isActive ? "Active" : "Inactive",
                      },
                      {
                        label: "Created At",
                        value: formatDateUTC(exam.createdAt),
                        icon: <Calendar className="w-4 h-4" />,
                      },
                      {
                        label: "Updated At",
                        value: formatDateUTC(exam.updatedAt),
                        icon: <Calendar className="w-4 h-4" />,
                      },
                    ]}
                  />
                ) : (
                  <EmptyState
                    icon={FileText}
                    iconColor="text-orange-600 dark:text-orange-300"
                    title="No Exam Details Found"
                    description="This exam doesn't have any details available yet."
                  />
                )}
              </div>

              {exam && (
                <div className="p-6">
                  <Card className="mb-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Subjects in this Exam
                      </h3>

                      <Button
                        variant="primary"
                        onClick={() => setShowAddSubject(true)}
                      >
                        + Add Subject
                      </Button>
                    </div>

                    {exam.subjects.length === 0 ? (
                      <EmptyState
                        icon={BookOpen}
                        iconColor="text-teal-600 dark:text-teal-300"
                        title="No Subjects Found"
                        description="This exam doesn't have any subjects added yet."
                      />
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {exam.subjects.map((subject) => (
                          <UniversalEntityCard
                            key={subject._id}
                            data={subject}
                            title={subject.title}
                            idLabel="Subject ID"
                            idValue={subject.subjectId}
                            createdAt={subject.createdAt}
                            updatedAt={subject.updatedAt}
                            isActive={subject.isActive}
                            icon={BookOpen}
                            iconBgColor="bg-teal-200 dark:bg-teal-900"
                            iconColor="text-teal-600 dark:text-teal-300"
                            onClick={handleSubjectClick}
                            onDelete={handleDeleteSubject}
                            deleted={subject}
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
            : `Delete ${exam?.title}?`
        }
        message={
          modalType.type === "error" || modalType.type === "success"
            ? msg?.text ?? ""
            : "Are you sure you want to delete this exam? This action cannot be undone."
        }
        confirmText={modalType.type === "danger" ? "Delete" : "OK"}
        cancelText={modalType.type === "danger" ? "Cancel" : ""}
        onConfirm={modalType.type === "danger" ? handleDeleteExam : onClose}
      />

      <AddSubject
        isModalOpen={showAddSubject}
        onModalClose={() => setShowAddSubject(false)}
        exam={exam}
      />
      <UniversalDeleteModal
        modalType={modalDelete}
        handleDelete={handleDelete}
        onClose={onCLoseDeleteModal}
        msg={msg}
        loading={deleteLoading}
        message="Are you sure you want to delete this subject? This action cannot be undone."
        title={selectedSubject?.title}
      />
      <UniversalUpdateModal
        key={examId + showEdit}
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        modalTitle="Edit Exam"
        nameLabel="Exam Name"
        defaultTitle={exam ? exam.title : ""}
        defaultStatus={exam ? exam.isActive : false}
        onSubmit={handleUpdate}
        loading={updateLoading}
      />
    </>
  );
};

export default ExamDetailView;
