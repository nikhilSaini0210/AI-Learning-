import React, { useState } from "react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import type {
  Course,
  CreateExamPayload,
  Message,
  ModalStatus,
} from "../../types";
import { Loader2 } from "lucide-react";
import { ApiError } from "../../../utils/ApiError";
import StatusModal from "../ui/StatusModal";
import { useAdmin } from "../../hooks/useAdmin";

interface Props {
  isModalOpen: boolean;
  onModalClose: () => void;
  course: Course | null;
}

const AddExam: React.FC<Props> = ({ isModalOpen, onModalClose, course }) => {
  const { createExam, getCourseById } = useAdmin();
  const [examCreate, setExamCreate] = useState<CreateExamPayload>({
    examId: "",
    title: "",
    courseId: "",
    isActive: true,
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });

  const onClose = () => {
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const onModalClosed = () => {
    setExamCreate({
      examId: "",
      title: "",
      courseId: "",
      isActive: true,
    });
    onModalClose();
  };

  const handleCreateExam = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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

    if (!examCreate.examId) {
      setMsg({
        type: "error",
        text: "Please enter examId.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!examCreate.title) {
      setMsg({
        type: "error",
        text: "Please enter title.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    setCreateLoading(true);
    try {
      const payload: CreateExamPayload = {
        ...examCreate,
        courseId: course.courseId,
        examId: examCreate.examId.toLowerCase(),
      };

      await createExam(payload);
      await getCourseById(course._id);
      setMsg({
        type: "success",
        text: "Exam created successfully.",
      });
      setModalType({
        isOpen: true,
        type: "success",
      });
      onModalClosed();
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Unable to create exam. Please try again later.",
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
      setCreateLoading(false);
    }
  };

  return (
    <>
      <Modal isOpen={isModalOpen} onClose={onModalClosed} title="Add New Exam">
        <form className="space-y-4" onSubmit={handleCreateExam}>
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
              onClick={onModalClosed}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
      <StatusModal
        isOpen={modalType.isOpen}
        onClose={onClose}
        type={modalType.type}
        title={modalType.type === "error" ? "Oops!" : "Success!"}
        message={msg?.text ?? ""}
        confirmText={"OK"}
        cancelText={""}
        onConfirm={onClose}
      />
    </>
  );
};

export default AddExam;
