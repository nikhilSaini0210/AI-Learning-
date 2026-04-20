import { motion } from "framer-motion";
import { daysLeft } from "../../utils/calculationUtils";
import { AlertCircle } from "lucide-react";
import type { FC } from "react";

interface Props {
  expiryDate?: string | null;
  startDate?: string;
}

const ExpiryWarning: FC<Props> = ({ expiryDate, startDate }) => {
  const remainingDays = daysLeft(expiryDate, startDate);

  if (!expiryDate || remainingDays > 7 || remainingDays <= 0) {
    return null;
  }

  const isUrgent = remainingDays <= 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`mt-4 flex items-start gap-3 px-4 py-3 rounded-xl
        text-sm backdrop-blur-sm transition-colors duration-300
        ${
          isUrgent
            ? "bg-red-50 border border-red-200 text-red-700 " +
              "dark:bg-red-500/15 dark:border-red-500/30 dark:text-red-300 " +
              "ring-1 ring-red-300/60 dark:ring-red-500/25"
            : "bg-amber-50 border border-amber-200 text-amber-700 " +
              "dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-300 " +
              "ring-1 ring-amber-300/50 dark:ring-amber-500/20"
        }`}
    >
      <motion.div
        animate={
          isUrgent
            ? { scale: [1, 1.25, 1], opacity: [0.8, 1, 0.8] }
            : { scale: [1, 1.15, 1] }
        }
        transition={{
          duration: isUrgent ? 1.2 : 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="shrink-0 mt-0.5"
      >
        <AlertCircle
          size={17}
          className={
            isUrgent
              ? "text-red-500 dark:text-red-400"
              : "text-amber-500 dark:text-amber-400"
          }
        />
      </motion.div>

      <span className="font-medium leading-snug">
        {isUrgent ? (
          <>
            <strong className="font-bold">Expires very soon!</strong> Only{" "}
            <strong
              className={`font-black ${
                isUrgent
                  ? "text-red-600 dark:text-red-300"
                  : "text-amber-600 dark:text-amber-300"
              }`}
            >
              {remainingDays}
            </strong>{" "}
            day{remainingDays > 1 && "s"} left — renew now to avoid losing
            access.
          </>
        ) : (
          <>
            Plan expires in{" "}
            <strong className="font-black text-amber-600 dark:text-amber-300">
              {remainingDays}
            </strong>{" "}
            day{remainingDays > 1 && "s"}. Renew soon to keep access!
          </>
        )}
      </span>

      {isUrgent && (
        <motion.div
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full
            bg-red-500 dark:bg-red-400"
        />
      )}
    </motion.div>
  );
};

export default ExpiryWarning;
