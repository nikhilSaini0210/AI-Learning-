import React, { useState } from "react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { Loader2 } from "lucide-react";
import type { UpdatePayload } from "../../types";

type UniversalUpdateModalProps = {
  isOpen: boolean;
  onClose: () => void;

  defaultTitle: string;
  defaultStatus: boolean;
  defaultDescription?: string;

  modalTitle: string;
  nameLabel?: string;
  descriptionLabel?: string;

  onSubmit: (data: UpdatePayload) => Promise<void>;
  loading?: boolean;
};

const UniversalUpdateModal: React.FC<UniversalUpdateModalProps> = ({
  isOpen,
  onClose,
  defaultTitle = "",
  defaultStatus = false,
  defaultDescription = "",
  modalTitle,
  nameLabel = "Name",
  descriptionLabel,
  onSubmit,
  loading = false,
}) => {
  const [title, setTitle] = useState(defaultTitle);
  const [description, setDescription] = useState(defaultDescription);
  const [isActive, setIsActive] = useState(defaultStatus);

  const hasChanges =
    title.trim() !== defaultTitle.trim() ||
    description.trim() !== defaultDescription.trim() ||
    isActive !== defaultStatus;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasChanges) return;

    const payload: UpdatePayload = {};

    if (title.trim() !== defaultTitle.trim()) {
      payload.title = title.trim();
    }

    if (description.trim() !== defaultDescription.trim()) {
      payload.description = description.trim();
    }

    if (isActive !== defaultStatus) {
      payload.isActive = isActive;
    }

    await onSubmit(payload);
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modalTitle}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={nameLabel}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`Enter ${nameLabel.toLowerCase()}`}
        />

        {/* ✅ Description Textarea (Only if label provided) */}
        {descriptionLabel && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {descriptionLabel}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={`Enter ${descriptionLabel.toLowerCase()}`}
              rows={4}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 
              bg-white dark:bg-gray-800 text-gray-900 dark:text-white 
              px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        )}

        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded accent-indigo-600"
          />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Active
          </span>
        </label>

        <div className="flex gap-3 pt-4">
          <Button
            type="submit"
            variant="primary"
            className="flex-1"
            disabled={loading || !hasChanges}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Updating...
              </span>
            ) : (
              "Update"
            )}
          </Button>

          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default UniversalUpdateModal;
