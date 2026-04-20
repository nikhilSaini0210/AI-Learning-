import {type FC } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
}

const SubscriptionModal: FC<Props> = ({ isOpen, onClose, onContinue }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 30 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="
              w-[90%] max-w-md rounded-2xl p-6 shadow-2xl
              bg-white/90 text-gray-900
              dark:bg-linear-to-br dark:from-[#0f172a] dark:to-[#020617] dark:text-white
              border border-gray-200 dark:border-white/10
              backdrop-blur-xl
            "
          >
            <div className="text-center">
              <h2 className="text-2xl font-bold">Unlock Full Access 🚀</h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                Subscribe to continue attempting exams and unlock premium
                features.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <button
                onClick={onContinue}
                className="
                  w-full rounded-xl py-3 font-semibold transition active:scale-95
                  bg-linear-to-r from-indigo-500 to-purple-600
                  text-white hover:opacity-90
                "
              >
                Continue to Subscribe
              </button>

              <button
                onClick={onClose}
                className="
                  w-full rounded-xl py-3 transition active:scale-95
                  border border-gray-300 text-gray-700 hover:bg-gray-100
                  dark:border-gray-600 dark:text-gray-300 dark:hover:bg-white/5
                "
              >
                I’ll do it later
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SubscriptionModal;
