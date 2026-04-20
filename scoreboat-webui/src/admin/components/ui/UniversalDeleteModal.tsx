import React from "react";
import StatusModal from "./StatusModal";
import type { Message, ModalStatus } from "../../types";

interface Props {
  modalType: ModalStatus;
  onClose: () => void;
  handleDelete: () => void;
  msg: Message | null;
  loading?: boolean;
  message?: string;
  title?: string;
}

const UniversalDeleteModal: React.FC<Props> = ({
  modalType,
  handleDelete,
  onClose,
  msg,
  loading,
  message = "",
  title = "",
}) => {
  if (!modalType.isOpen) {
    return null;
  }

  return (
    <StatusModal
      isOpen={modalType.isOpen}
      onClose={onClose}
      type={modalType.type}
      loading={loading}
      title={
        modalType.type === "error"
          ? "Oops!"
          : modalType.type === "success"
          ? "Success!"
          : `Delete ${title}?`
      }
      message={
        modalType.type === "error" || modalType.type === "success"
          ? msg?.text ?? ""
          : message
      }
      confirmText={modalType.type === "danger" ? "Delete" : "OK"}
      cancelText={modalType.type === "danger" ? "Cancel" : ""}
      onConfirm={modalType.type === "danger" ? handleDelete : onClose}
    />
  );
};

export default UniversalDeleteModal;
