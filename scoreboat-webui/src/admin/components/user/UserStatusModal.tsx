import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Edit, Clock, Ban, X, Loader2, Unlock } from "lucide-react";
import Button from "../ui/Button";

interface UserStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
  onTemporaryBlock: () => void;
  onTemporaryUnblock?: () => void;
  onPermanentBlock: () => void;
  onPermanentUnblock?: () => void;
  permanentBlockedLoading?: boolean;
  temporaryBlockedLoading?: boolean;
  isPermanentlyBlocked?: boolean;
  isTemporarilyBlocked?: boolean;
}

const UserStatusModal: React.FC<UserStatusModalProps> = ({
  isOpen,
  onClose,
  onEdit,
  onTemporaryBlock,
  onTemporaryUnblock,
  onPermanentBlock,
  onPermanentUnblock,
  permanentBlockedLoading,
  temporaryBlockedLoading,
  isPermanentlyBlocked,
  isTemporarilyBlocked,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 shadow-xl p-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              User Actions
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3">
            <Button
              variant="primary"
              onClick={onEdit}
              className="w-full justify-start flex items-center gap-2"
            >
              <Edit className="w-5 h-5" />
              Edit User
            </Button>
            <Button
              variant={
                isPermanentlyBlocked
                  ? "secondary"
                  : isTemporarilyBlocked
                    ? "success"
                    : "warning"
              }
              onClick={
                isTemporarilyBlocked ? onTemporaryUnblock : onTemporaryBlock
              }
              disabled={permanentBlockedLoading || temporaryBlockedLoading || isPermanentlyBlocked}
              className="w-full flex justify-start items-center gap-2"
            >
              {temporaryBlockedLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  {isTemporarilyBlocked ? (
                    <Unlock className="w-5 h-5" />
                  ) : (
                    <Clock className="w-5 h-5" />
                  )}
                  {isTemporarilyBlocked
                    ? "Unblock Temporary"
                    : "Temporary Block"}
                </>
              )}
            </Button>
            <Button
              onClick={
                isPermanentlyBlocked ? onPermanentUnblock : onPermanentBlock
              }
              variant={isPermanentlyBlocked ? "success" : "danger"}
              className="w-full flex items-center justify-start gap-2"
              disabled={permanentBlockedLoading || temporaryBlockedLoading}
            >
              {permanentBlockedLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  {isPermanentlyBlocked ? (
                    <Unlock className="w-5 h-5" />
                  ) : (
                    <Ban className="w-5 h-5" />
                  )}
                  {isPermanentlyBlocked
                    ? "Unblock Permanently"
                    : "Permanent Block"}
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default UserStatusModal;
