import React from "react";
import Button from "../ui/Button";

interface Props {
  isOpen: boolean;
  onCancel: () => void;
  onPressed: () => void;
}

const ExitModal: React.FC<Props> = ({ onCancel, onPressed, isOpen }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-black rounded-lg p-6 max-w-md w-full">
        <h2 className="text-lg text-gray-900 dark:text-white font-semibold mb-3">Leave Exam?</h2>

        <p className="text-gray-600 dark:text-white/80 mb-6">
          If you leave this page your exam will be automatically submitted.
        </p>

        <div className="flex justify-end gap-3">
          <Button onClick={onCancel} variant="secondary">
            Cancel
          </Button>

          <Button onClick={onPressed} variant="danger">
            Submit Exam
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ExitModal;
