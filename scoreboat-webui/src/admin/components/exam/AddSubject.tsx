import React, { useState } from "react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import type {
  CreateSubjectPayload,
  Exam,
  Message,
  ModalStatus,
} from "../../types";
import { Loader2 } from "lucide-react";
import { ApiError } from "../../../utils/ApiError";
import { useAdmin } from "../../hooks/useAdmin";
import StatusModal from "../ui/StatusModal";

interface Props {
  isModalOpen: boolean;
  onModalClose: () => void;
  exam: Exam | null;
}

const AddSubject: React.FC<Props> = ({ isModalOpen, onModalClose, exam }) => {
  const { createSubject, getExamById } = useAdmin();
  const [subjectCreate, setSubjectCreate] = useState<CreateSubjectPayload>({
    subjectId: "",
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
    setSubjectCreate({
      subjectId: "",
      examId: "",
      title: "",
      courseId: "",
      isActive: true,
    });
    onModalClose();
  };

  const handleCreateSubject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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

    if (!subjectCreate.subjectId) {
      setMsg({
        type: "error",
        text: "Please enter subjectId.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!subjectCreate.title) {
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
      const payload: CreateSubjectPayload = {
        ...subjectCreate,
        courseId: exam.courseId,
        examId: exam.examId,
        subjectId: [exam.courseId, exam.examId, subjectCreate.subjectId]
          .map((v) => v.trim().toLowerCase().replace(/\s+/g, "-"))
          .filter(Boolean)
          .join("_"),
      };

      await createSubject(payload);
      await getExamById(exam._id);
      setMsg({
        type: "success",
        text: "Subject created successfully.",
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
            error.message ??
            "Unable to create subject. Please try again later.",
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
      <Modal
        isOpen={isModalOpen}
        onClose={onModalClosed}
        title="Add New Subject"
      >
        <form className="space-y-4" onSubmit={handleCreateSubject}>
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

export default AddSubject;
