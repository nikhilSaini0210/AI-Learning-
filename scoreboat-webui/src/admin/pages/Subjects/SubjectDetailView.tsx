import { BookOpen, Calendar } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import InfoRow from "../../components/ui/InfoRow";
import BackButton from "../../components/ui/BackButton";
import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Loader from "../../components/ui/Loader";
import { useAdmin } from "../../hooks/useAdmin";
import { formatDateUTC } from "../../utils/formatted";
import type { Message, ModalStatus, UpdatePayload } from "../../types";
import { ApiError } from "../../../utils/ApiError";
import StatusModal from "../../components/ui/StatusModal";
import { getGradient } from "../../utils/sbs";
import UniversalActionButton from "../../components/ui/UniversalActionButton";
import EmptyState from "../../components/ui/EmptyState";
import UniversalUpdateModal from "../../components/ui/UniversalUpdateModal";

const SubjectDetailView: FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { subjectId, title, subtitle } =
    (location.state as {
      subjectId: string;
      title: string;
      subtitle: string;
    }) || {};
  const { subject, getSubjectById, loading, deleteSubject, updateSubject } =
    useAdmin();
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const onClose = () => {
    if (msg?.isNavigate) {
      navigate("/admin/subjects", { replace: true });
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

  const handleDeleteSubject = async () => {
    if (!subjectId) {
      setMsg({
        type: "error",
        text: "Subject not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteSubject(subjectId);
      setMsg({
        type: "success",
        text: "Subject deleted successfully.",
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
            error.message ??
            "Unable to delete subject. Please try again later.",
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

  const handleUpdate = async (data: UpdatePayload) => {
    if (!subject) {
      setMsg({
        type: "error",
        text: "Subject not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setUpdateLoading(true);
    try {
      await updateSubject(subject?._id, data);
      await getSubjectById(subject._id);
      setMsg({
        type: "success",
        text: "Subject updated successfully.",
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
            error.message ?? "Unable to update subject. Please try again later.",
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
    if (subjectId) {
      getSubjectById(subjectId);
    }
  }, [getSubjectById, subjectId]);

  return (
    <>
      <div className="max-w-8xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
          <div
            className={`bg-linear-to-r ${getGradient(
              "teal"
            )} px-6 py-6 text-white rounded-t-2xl`}
          >
            <div className="flex items-center justify-between mb-4">
              <BackButton title="Back" />
              <UniversalActionButton
                editTitle="Edit Subject"
                onEdit={() => setShowEdit(true)}
                deleteTitle="Delete Subject"
                onDelete={onDelete}
              />
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {subject?.title ?? title}
                </h2>
                <p className="text-purple-100 text-sm">
                  Course ID: {subtitle || subject?.subjectId}
                </p>
              </div>
            </div>
            {subject && (
              <div className="flex gap-2">
                <Badge variant={subject.isActive ? "success" : "danger"}>
                  {subject.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
              <Loader size="md" text="Loading subject details..." />
            </div>
          ) : (
            <div className="p-6">
              {subject ? (
                <Card className="p-6 mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Subject Details
                  </h3>
                  <dl>
                    <InfoRow label="Subject ID" value={subject.subjectId} />
                    <InfoRow label="Course ID" value={subject.courseId} />
                    <InfoRow label="Exam ID" value={subject.examId} />
                    <InfoRow label="Database ID" value={subject._id} />
                    <InfoRow
                      label="Status"
                      value={subject.isActive ? "Active" : "Inactive"}
                    />
                    <InfoRow
                      label="Created At"
                      value={formatDateUTC(subject.createdAt)}
                      icon={<Calendar className="w-4 h-4" />}
                    />
                    <InfoRow
                      label="Updated At"
                      value={formatDateUTC(subject.updatedAt)}
                      icon={<Calendar className="w-4 h-4" />}
                    />
                  </dl>
                </Card>
              ) : (
                <EmptyState
                  icon={BookOpen}
                  iconColor="text-blue-600 dark:text-blue-300"
                  title="No Subject Details Found"
                  description="This subject doesn't have any details available yet."
                />
              )}
            </div>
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
            : `Delete ${subject?.title}?`
        }
        message={
          modalType.type === "error" || modalType.type === "success"
            ? msg?.text ?? ""
            : "Are you sure you want to delete this subject? This action cannot be undone."
        }
        confirmText={modalType.type === "danger" ? "Delete" : "OK"}
        cancelText={modalType.type === "danger" ? "Cancel" : ""}
        onConfirm={modalType.type === "danger" ? handleDeleteSubject : onClose}
      />

      <UniversalUpdateModal
        key={subjectId + showEdit}
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        modalTitle="Edit Subject"
        nameLabel="Subject Name"
        defaultTitle={subject ? subject.title : ""}
        defaultStatus={subject ? subject.isActive : false}
        onSubmit={handleUpdate}
        loading={updateLoading}
      />
    </>
  );
};

export default SubjectDetailView;
