import { motion, AnimatePresence } from "framer-motion";
import { Ban } from "lucide-react";

const LimitReachedAlert = ({ show }: { show: boolean }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.97 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 relative overflow-hidden flex items-center gap-3
            px-4 py-3 rounded-xl text-sm font-semibold
            backdrop-blur-sm transition-colors duration-300
            bg-red-50 border border-red-200 text-red-700
            ring-1 ring-red-300/50
            dark:bg-red-500/15 dark:border-red-500/30
            dark:text-red-300 dark:ring-red-500/25"
        >
          <motion.div
            animate={{ opacity: [0, 0.6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-xl pointer-events-none
              hidden dark:block
              bg-linear-to-r from-red-600/10 via-red-500/20 to-red-600/10"
          />
          <motion.div
            animate={{ rotate: [0, -12, 12, -12, 0] }}
            transition={{
              duration: 0.5,
              repeat: Infinity,
              repeatDelay: 2.5,
              ease: "easeInOut",
            }}
            className="shrink-0 relative z-10"
          >
            <Ban
              size={17}
              className="text-red-500 dark:text-red-400 transition-colors duration-300"
            />
          </motion.div>
          <span className="relative z-10">
            Usage limit reached —{" "}
            <span className="font-black text-red-600 dark:text-red-300 transition-colors duration-300">
              upgrade
            </span>{" "}
            to continue
          </span>
          <motion.div
            animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full
              bg-red-400 dark:bg-red-400 transition-colors duration-300"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LimitReachedAlert;