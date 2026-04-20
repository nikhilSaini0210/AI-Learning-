import { useMemo, useState, type FC } from "react";
import Modal from "../../components/ui/Modal";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { Loader2 } from "lucide-react";
import type {
  CreateCoursePayload,
  CreateExamPayload,
  CreateSubjectPayload,
  Message,
  ModalStatus,
  ModalType,
} from "../../types";
import { useAdmin } from "../../hooks/useAdmin";
import { ApiError } from "../../../utils/ApiError";
import StatusModal from "../../components/ui/StatusModal";
import Loader from "../../components/ui/Loader";
import FilterSelect from "../../components/ui/FilterSelect";

interface Props {
  modalTyped: string;
  isModalOpen: boolean;
  onModalClose: () => void;
  statusModal: ModalStatus;
  onStatusModal: (type: ModalType) => void;
  onCloseStatusModal: () => void;
}

const QuictActions: FC<Props> = ({
  modalTyped,
  isModalOpen,
  onModalClose,
  statusModal,
  onStatusModal,
  onCloseStatusModal,
}) => {
  const {
    createCourse,
    getDashboardStats,
    filterLoading,
    courseFilters,
    createExam,
    examFilters,
    createSubject,
  } = useAdmin();
  const [createLoading, setCreateLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [courseCreate, setCourseCreate] = useState<CreateCoursePayload>({
    courseId: "",
    title: "",
    isActive: true,
  });
  const [examCreate, setExamCreate] = useState<CreateExamPayload>({
    examId: "",
    title: "",
    courseId: "",
    isActive: true,
  });
  const [subjectCreate, setSubjectCreate] = useState<CreateSubjectPayload>({
    subjectId: "",
    examId: "",
    title: "",
    courseId: "",
    isActive: true,
  });

  const onClose = () => {
    setMsg(null);
    onCloseStatusModal();
  };

  const onModalClosed = () => {
    setCourseCreate({
      courseId: "",
      isActive: true,
      title: "",
    });
    setExamCreate({
      examId: "",
      title: "",
      courseId: "",
      isActive: true,
    });
    setSubjectCreate({
      subjectId: "",
      examId: "",
      title: "",
      courseId: "",
      isActive: true,
    });
    onModalClose();
  };

  const filteredExamOptions = useMemo(
    () =>
      examFilters.filter((exam) => exam.identifier === subjectCreate.courseId),
    [examFilters, subjectCreate.courseId]
  );

  const handleCreateCourse = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!courseCreate.courseId) {
      setMsg({
        type: "error",
        text: "Please enter courseId.",
      });
      onStatusModal("error");
      return;
    }

    if (!courseCreate.title) {
      setMsg({
        type: "error",
        text: "Please enter title.",
      });
      onStatusModal("error");
      return;
    }

    setCreateLoading(true);
    try {
      const payload: CreateCoursePayload = {
        ...courseCreate,
        courseId: courseCreate.courseId.toLowerCase(),
      };

      await createCourse(payload);
      await getDashboardStats({ loader: true });
      setMsg({
        type: "success",
        text: "Course created successfully.",
      });
      onStatusModal("success");
      onModalClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Unable to create course. Please try again later.",
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      onStatusModal("error");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleCreateExam = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!examCreate.courseId) {
      setMsg({
        type: "error",
        text: "Please select course.",
      });
      onStatusModal("error");
      return;
    }

    if (!examCreate.examId) {
      setMsg({
        type: "error",
        text: "Please enter examId.",
      });
      onStatusModal("error");
      return;
    }

    if (!examCreate.title) {
      setMsg({
        type: "error",
        text: "Please enter title.",
      });
      onStatusModal("error");
      return;
    }

    setCreateLoading(true);
    try {
      const payload: CreateExamPayload = {
        ...examCreate,
        examId: examCreate.examId.toLowerCase(),
      };

      await createExam(payload);
      await getDashboardStats({ loader: true });
      setMsg({
        type: "success",
        text: "Course created successfully.",
      });
      onStatusModal("success");
      onModalClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Unable to create course. Please try again later.",
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      onStatusModal("error");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!subjectCreate.courseId) {
      setMsg({
        type: "error",
        text: "Please select course.",
      });
      onStatusModal("error");
      return;
    }

    if (!subjectCreate.examId) {
      setMsg({
        type: "error",
        text: "Please select exam.",
      });
      onStatusModal("error");
      return;
    }

    if (!subjectCreate.subjectId) {
      setMsg({
        type: "error",
        text: "Please enter subjectId.",
      });
      onStatusModal("error");
      return;
    }

    if (!subjectCreate.title) {
      setMsg({
        type: "error",
        text: "Please enter title.",
      });
      onStatusModal("error");
      return;
    }

    setCreateLoading(true);
    try {
      const payload: CreateSubjectPayload = {
        ...subjectCreate,
        subjectId: [
          subjectCreate.courseId,
          subjectCreate.examId,
          subjectCreate.subjectId,
        ]
          .map((v) => v.trim().toLowerCase().replace(/\s+/g, "-"))
          .filter(Boolean)
          .join("_"),
      };

      await createSubject(payload);
      await getDashboardStats({ loader: true });
      setMsg({
        type: "success",
        text: "Subject created successfully.",
      });
      onStatusModal("success");
      onModalClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ??
            "Unable to create subject. Please try again later.",
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      onStatusModal("error");
    } finally {
      setCreateLoading(false);
    }
  };

  const getModals = () => {
    if (modalTyped === "course" && isModalOpen) {
      return (
        <Modal
          isOpen={isModalOpen}
          onClose={onModalClosed}
          title="Add New Course"
        >
          <form className="space-y-4" onSubmit={handleCreateCourse}>
            <Input
              label="Course ID"
              placeholder="e.g., student"
              onChange={(e) =>
                setCourseCreate({
                  ...courseCreate,
                  courseId: e.target.value,
                })
              }
            />
            <Input
              label="Title"
              placeholder="e.g., I am student"
              onChange={(e) =>
                setCourseCreate({
                  ...courseCreate,
                  title: e.target.value,
                })
              }
            />

            <label
              className="inline-flex items-center gap-2 cursor-pointer select-none"
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="checkbox"
                checked={courseCreate.isActive}
                onChange={(e) =>
                  setCourseCreate({
                    ...courseCreate,
                    isActive: e.target.checked,
                  })
                }
                className="
                h-4 w-4 rounded border-gray-400 dark:border-gray-600
                accent-indigo-600 dark:accent-indigo-500
              "
              />

              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Active
              </span>
            </label>

            <div className="flex gap-3 pt-4">
              <Button
                disabled={createLoading}
                variant="primary"
                className="flex-1"
              >
                {createLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin w-5 h-5" />
                    Processing...
                  </span>
                ) : (
                  "Create"
                )}
              </Button>
              <Button
                disabled={createLoading}
                variant="secondary"
                onClick={onModalClose}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Modal>
      );
    }

    if (modalTyped === "exam" && isModalOpen) {
      return (
        <Modal isOpen={isModalOpen} onClose={onModalClose} title="Add New Exam">
          {filterLoading ? (
            <Loader size="md" text="Please wait..." />
          ) : (
            <form className="space-y-4" onSubmit={handleCreateExam}>
              <FilterSelect
                label="Course"
                value={examCreate.courseId}
                onChange={(value) =>
                  setExamCreate((prev) => ({
                    ...prev,
                    courseId: value,
                  }))
                }
                options={courseFilters}
                disabled={createLoading}
              />

              <Input
                label="Exam ID"
                placeholder="e.g., jee"
                onChange={(e) =>
                  setExamCreate({
                    ...examCreate,
                    examId: e.target.value,
                  })
                }
              />
              <Input
                label="Title"
                placeholder="e.g., JEE"
                onChange={(e) =>
                  setExamCreate({
                    ...examCreate,
                    title: e.target.value,
                  })
                }
              />

              <label
                className="inline-flex items-center gap-2 cursor-pointer select-none"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={examCreate.isActive}
                  onChange={(e) =>
                    setExamCreate({
                      ...examCreate,
                      isActive: e.target.checked,
                    })
                  }
                  className="
                h-4 w-4 rounded border-gray-400 dark:border-gray-600
                accent-indigo-600 dark:accent-indigo-500
              "
                />

                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Active
                </span>
              </label>

              <div className="flex gap-3 pt-4">
                <Button
                  disabled={createLoading}
                  variant="primary"
                  className="flex-1"
                >
                  {createLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin w-5 h-5" />
                      Processing...
                    </span>
                  ) : (
                    "Create"
                  )}
                </Button>
                <Button
                  disabled={createLoading}
                  variant="secondary"
                  onClick={onModalClose}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </Modal>
      );
    }

    if (modalTyped === "subject" && isModalOpen) {
      return (
        <Modal
          isOpen={isModalOpen}
          onClose={onModalClose}
          title="Add New Subject"
        >
          {filterLoading ? (
            <Loader size="md" text="Please wait..." />
          ) : (
            <form className="space-y-4" onSubmit={handleCreateSubject}>
              <FilterSelect
                label="Course"
                value={subjectCreate.courseId}
                onChange={(value) =>
                  setSubjectCreate((prev) => ({
                    ...prev,
                    courseId: value,
                    examId: "",
                  }))
                }
                options={courseFilters}
                disabled={createLoading}
              />

              <FilterSelect
                label="Exam"
                value={subjectCreate.examId ?? ""}
                onChange={(value) =>
                  setSubjectCreate((prev) => ({
                    ...prev,
                    examId: value,
                  }))
                }
                options={filteredExamOptions}
                disabled={createLoading || !subjectCreate.courseId}
              />

              <Input
                label="Subject ID"
                placeholder="e.g., phy"
                onChange={(e) =>
                  setSubjectCreate((prev) => ({
                    ...prev,
                    subjectId: e.target.value,
                  }))
                }
              />
              <Input
                label="Title"
                placeholder="e.g., Physics"
                onChange={(e) =>
                  setSubjectCreate((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
              />

              <label
                className="inline-flex items-center gap-2 cursor-pointer select-none"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={subjectCreate.isActive}
                  onChange={(e) =>
                    setSubjectCreate((prev) => ({
                      ...prev,
                      isActive: e.target.checked,
                    }))
                  }
                  className="
                h-4 w-4 rounded border-gray-400 dark:border-gray-600
                accent-indigo-600 dark:accent-indigo-500
              "
                />

                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Active
                </span>
              </label>

              <div className="flex gap-3 pt-4">
                <Button
                  disabled={createLoading}
                  variant="primary"
                  className="flex-1"
                >
                  {createLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin w-5 h-5" />
                      Processing...
                    </span>
                  ) : (
                    "Create"
                  )}
                </Button>
                <Button
                  disabled={createLoading}
                  variant="secondary"
                  onClick={onModalClose}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </Modal>
      );
    }

    return null;
  };

  return (
    <>
      {getModals()}
      <StatusModal
        isOpen={statusModal.isOpen}
        onClose={onClose}
        type={statusModal.type}
        title={statusModal.type === "error" ? "Oops!" : "success"}
        message={msg?.text ?? ""}
        confirmText={"OK"}
        cancelText=""
        onConfirm={onClose}
      />
    </>
  );
};

export default QuictActions;
