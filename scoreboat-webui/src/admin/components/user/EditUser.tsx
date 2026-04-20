import React, { useEffect, useMemo, useState } from "react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import StatusModal from "../ui/StatusModal";
import Button from "../ui/Button";
import { Loader2 } from "lucide-react";
import type {
  Message,
  ModalStatus,
  UpdateUserPayload,
  User,
} from "../../types";
import { useAdmin } from "../../hooks/useAdmin";
import Loader from "../ui/Loader";
import FilterSelect from "../ui/FilterSelect";
import { ApiError } from "../../../utils/ApiError";

interface Props {
  isModalOpen: boolean;
  onClose: () => void;
  user: User | null;
  mode?: "all" | "single";
}

const EditUser: React.FC<Props> = ({
  isModalOpen,
  onClose,
  user,
  mode = "single",
}) => {
  const {
    getExamFilters,
    examFilters,
    courseFilters,
    filterLoading,
    getUserById,
    getAllUsers,
    updateUser,
  } = useAdmin();
  const [updateLoading, setUpdateLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [updateData, setUpdateData] = useState<UpdateUserPayload>({
    username: "",
    course: "",
    exam: "",
    roles: [],
    isVerified: false,
  });

  const filteredExamOptions = useMemo(
    () => examFilters.filter((exam) => exam.identifier === updateData.course),
    [examFilters, updateData.course],
  );

  const onStatusClose = () => {
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const onModalClosed = () => {
    onClose();
  };

  const handleRoleToggle = (role: string) => {
    setUpdateData((prev) => ({
      ...prev,
      roles: prev.roles?.includes(role)
        ? prev.roles.filter((r) => r !== role)
        : [...(prev.roles ?? []), role],
    }));
  };

  const handleUserUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) {
      setMsg({ text: "User not found.", type: "error" });
      setModalType({ isOpen: true, type: "error" });
      return;
    }

    if (updateData.course && updateData.course !== user.course?.courseId) {
      if (!updateData.exam) {
        setMsg({ text: "Please select exam.", type: "error" });
        setModalType({ isOpen: true, type: "error" });
        return;
      }
      if (updateData.exam === user.exam?.examId) {
        setMsg({ text: "Please change exam also.", type: "error" });
        setModalType({ isOpen: true, type: "error" });
        return;
      }
    }

    try {
      setUpdateLoading(true);
      await updateUser(user._id, updateData);
      if (mode === "single") {
        await getUserById(user._id);
      } else {
        await getAllUsers({ loader: true });
      }

      setMsg({ text: "User updated successfully", type: "success" });
      setModalType({ isOpen: true, type: "success" });
      onModalClosed();
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Failed to update user. Please try again later.",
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
      setModalType({ isOpen: true, type: "error" });
    } finally {
      setUpdateLoading(false);
    }
  };

  useEffect(() => {
    if (user && isModalOpen) {
      getExamFilters();
      setUpdateData({
        username: user.username ?? "",
        course: user.course?.courseId ?? "",
        exam: user.exam?.examId ?? "",
        roles: user.roles ?? [],
        isVerified: user.isVerified ?? false,
      });
    }
  }, [user, isModalOpen, getExamFilters]);

  return (
    <>
      <Modal isOpen={isModalOpen} onClose={onModalClosed} title="Edit User">
        {filterLoading ? (
          <Loader size="md" text="Please wait..." />
        ) : (
          <form className="space-y-4" onSubmit={handleUserUpdate}>
            <Input
              label="Username"
              placeholder="e.g., xyz"
              value={updateData.username}
              onChange={(e) =>
                setUpdateData((prev) => ({
                  ...prev,
                  username: e.target.value,
                }))
              }
            />

            <FilterSelect
              label="Course"
              value={updateData.course ?? "e.g., student"}
              onChange={(value) =>
                setUpdateData((prev) => ({
                  ...prev,
                  course: value,
                  exam: "",
                }))
              }
              options={courseFilters}
              disabled={updateLoading}
            />

            <FilterSelect
              label="Exam"
              value={updateData.exam ?? ""
              }
              onChange={(value) =>
                setUpdateData((prev) => ({
                  ...prev,
                  exam: value,
                }))
              }
              options={filteredExamOptions}
              disabled={updateLoading || !updateData.course}
            />

            {/* Roles */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Roles
              </label>
              <div className="flex gap-4">
                {["student", "admin"].map((role) => (
                  <label
                    key={role}
                    className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
                  >
                    <input
                      type="checkbox"
                      checked={updateData.roles?.includes(role)}
                      onChange={() => handleRoleToggle(role)}
                    />
                    {role}
                  </label>
                ))}
              </div>
            </div>

            {/* Verified */}
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={updateData.isVerified}
                onChange={(e) =>
                  setUpdateData((prev) => ({
                    ...prev,
                    isVerified: e.target.checked,
                  }))
                }
              />
              Verified Email
            </label>

            <div className="flex gap-3 pt-4">
              <Button
                disabled={updateLoading}
                variant="primary"
                className="flex-1"
              >
                {updateLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin w-5 h-5" />
                    Processing...
                  </span>
                ) : (
                  "Update"
                )}
              </Button>
              <Button
                disabled={updateLoading}
                variant="secondary"
                onClick={onModalClosed}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Modal>
      <StatusModal
        isOpen={modalType.isOpen}
        onClose={onStatusClose}
        type={modalType.type}
        title={modalType.type === "error" ? "Oops!" : "Success!"}
        message={msg?.text ?? ""}
        confirmText={"OK"}
        cancelText={""}
        onConfirm={onStatusClose}
      />
    </>
  );
};

export default EditUser;
