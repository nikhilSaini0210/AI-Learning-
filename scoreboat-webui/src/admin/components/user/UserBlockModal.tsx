import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, X, MessageSquare, Ban } from "lucide-react";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import { formatDateUTC } from "../../utils/formatted";

type BlockMode = "temporary" | "permanent";

interface Props {
  open: boolean;
  loading?: boolean;
  mode: BlockMode;
  onClose: () => void;
  onConfirm: (payload: { days?: number; reason?: string }) => void;
}

const DAY_OPTIONS = [3, 7, 15, 30];

const UserBlockModal: React.FC<Props> = ({
  open,
  loading = false,
  mode,
  onClose,
  onConfirm,
}) => {
  const [selectedDays, setSelectedDays] = React.useState<number | null>(null);
  const [reason, setReason] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      setSelectedDays(null);
      setReason("");
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 shadow-xl p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  {mode === "temporary" ? (
                    <Clock className="w-5 h-5 text-amber-500" />
                  ) : (
                    <Ban className="w-5 h-5 text-red-600" />
                  )}
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {mode === "temporary"
                      ? "Temporary Block"
                      : "Permanent Block"}
                  </h3>
                </div>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
                {mode === "temporary"
                  ? "Select how long you want to temporarily block this user. The account will be automatically unblocked after the selected duration."
                  : "This will permanently block the user. They will not be able to access their account unless unblocked by an admin."}
              </p>
              {mode === "temporary" && (
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {DAY_OPTIONS.map((days) => (
                    <button
                      key={days}
                      onClick={() => setSelectedDays(days)}
                      className={`rounded-xl border px-4 py-3 text-sm font-medium transition
                        ${
                          selectedDays === days
                            ? "border-amber-500 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300"
                            : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                        }`}
                    >
                      <Badge variant="warning" className="mb-1">
                        {days} Days
                      </Badge>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Until {getBlockedUntilDate(days)}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Reason <span className="text-gray-400">(optional)</span>
                </label>

                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <textarea
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason for block (optional)"
                    className={`w-full pl-10 pr-3 py-2 rounded-lg border text-sm bg-white dark:bg-gray-800
                      border-gray-300 dark:border-gray-700
                      text-gray-900 dark:text-gray-100
                      focus:outline-none focus:ring-2 ${
                        mode === "temporary"
                          ? "focus:ring-amber-500"
                          : "focus:ring-red-600"
                      }`}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="secondary"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancel
                </Button>

                <Button
                  variant={mode === "temporary" ? "warning" : "danger"}
                  disabled={loading || (mode === "temporary" && !selectedDays)}
                  onClick={() =>
                    onConfirm({
                      days:
                        mode === "temporary"
                          ? (selectedDays ?? undefined)
                          : undefined,
                      reason: reason.trim() || undefined,
                    })
                  }
                >
                  {loading ? "Blocking..." : "Confirm Block"}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default UserBlockModal;

const getBlockedUntilDate = (days: number): string => {
  return formatDateUTC(
    new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
  );
};
