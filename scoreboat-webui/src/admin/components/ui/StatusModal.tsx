import { type FC, useEffect } from "react";
import {
  X,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  Trash2,
} from "lucide-react";
import type { ModalType } from "../../types";

interface StatusModalProps {
  isOpen: boolean;
  onClose: () => void;

  type?: ModalType;

  title: string;
  message: string;

  confirmText?: string;
  cancelText?: string;

  onConfirm?: () => void;

  loading?: boolean;

  autoClose?: boolean;
  autoCloseDelay?: number; // ms
}

const StatusModal: FC<StatusModalProps> = ({
  isOpen,
  onClose,
  type = "info",
  title,
  message,
  confirmText = "OK",
  cancelText = "Cancel",
  onConfirm,
  loading = false,
  autoClose = false,
  autoCloseDelay = 2500,
}) => {
  useEffect(() => {
    if (!isOpen || !autoClose || loading) return;

    const t = setTimeout(onClose, autoCloseDelay);
    return () => clearTimeout(t);
  }, [isOpen, autoClose, autoCloseDelay, loading, onClose]);

  if (!isOpen) return null;

  const iconClass = "w-12 h-12";

  const iconMap = {
    success: <CheckCircle2 className={iconClass} />,
    error: <AlertCircle className={iconClass} />,
    warning: <AlertTriangle className={iconClass} />,
    info: <Info className={iconClass} />,
    confirm: <AlertTriangle className={iconClass} />,
    danger: <Trash2 className={iconClass} />,
    default: <Info className={iconClass} />,
  } as const;

  const colorMap = {
    success:
      "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
    error: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
    warning:
      "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400",
    info: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
    confirm:
      "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400",
    danger: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
    default: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
  } as const;

  const btnColor =
    type === "error"
      ? "bg-red-600 hover:bg-red-700"
      : type === "success"
      ? "bg-green-600 hover:bg-green-700"
      : type === "warning"
      ? "bg-yellow-600 hover:bg-yellow-700"
      : type === "danger"
      ? "bg-red-600 hover:bg-red-700"
      : "bg-indigo-600 hover:bg-indigo-700";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => !loading && onClose()}
      />

      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            disabled={loading}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-6 h-6" />
          </button>

          {type && (
            <div className="flex justify-center mb-4">
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center ${colorMap[type]}`}
              >
                {iconMap[type]}
              </div>
            </div>
          )}

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-3">
            {title}
          </h2>

          <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
            {message}
          </p>

          {/* Buttons only for confirm or when onConfirm exists */}
          {(type === "confirm" || type === "danger" || onConfirm) && (
            <div className="flex flex-col sm:flex-row gap-3">
              {cancelText && (
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-gray-100 dark:text-white text-gary-900 dark:bg-gray-700 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-900"
                >
                  {cancelText}
                </button>
              )}

              <button
                onClick={onConfirm}
                disabled={loading}
                className={`flex-1 px-6 py-3 rounded-xl text-white ${btnColor}`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin w-5 h-5" />
                    Processing...
                  </span>
                ) : (
                  confirmText
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatusModal;
