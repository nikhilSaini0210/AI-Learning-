import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { getDaysInMonth } from "../../utils/calculationUtils";

interface Props {
  startDate: string | Date;
  expiryDate: string | Date;
}

const MonthlyResetCountdown: React.FC<Props> = ({ startDate, expiryDate }) => {
  const [timeLeft, setTimeLeft] = useState("");

  const isExpired = timeLeft === "Plan expired";
  const isResetting = timeLeft === "Resetting...";

  useEffect(() => {
    const start = new Date(startDate);
    const expiry = new Date(expiryDate);

    const getNextResetDate = () => {
      const now = new Date();
      const year = now.getFullYear();
      let month = now.getMonth();

      const resetDay = start.getDate();
      const daysInMonth = getDaysInMonth(year, month);
      let day = Math.min(resetDay, daysInMonth);

      let resetDate = new Date(
        year,
        month,
        day,
        start.getHours(),
        start.getMinutes(),
        start.getSeconds(),
      );

      if (resetDate <= now) {
        month += 1;
        const daysNextMonth = getDaysInMonth(year, month);
        day = Math.min(resetDay, daysNextMonth);
        resetDate = new Date(
          year,
          month,
          day,
          start.getHours(),
          start.getMinutes(),
          start.getSeconds(),
        );
      }

      if (resetDate > expiry) return null;
      return resetDate;
    };

    const interval = setInterval(() => {
      const resetDate = getNextResetDate();

      if (!resetDate) {
        setTimeLeft("Plan expired");
        clearInterval(interval);
        return;
      }

      const diff = resetDate.getTime() - Date.now();

      if (diff <= 0) {
        setTimeLeft("Resetting...");
        return;
      }

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);

      setTimeLeft(`${d}d ${h}h ${m}m`);
    }, 1000);

    return () => clearInterval(interval);
  }, [startDate, expiryDate]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`mt-5 relative overflow-hidden flex items-center gap-3
        px-4 py-3 rounded-xl text-sm backdrop-blur-sm
        transition-colors duration-300
        ${
          isExpired
            ? 
              "bg-red-50 border border-red-200 text-red-600 ring-1 ring-red-300/50 " +
              "dark:bg-red-500/10 dark:border-red-500/25 dark:text-red-400 dark:ring-red-500/20"
            : isResetting
            ? 
              "bg-emerald-50 border border-emerald-200 text-emerald-700 ring-1 ring-emerald-300/50 " +
              "dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-400 dark:ring-emerald-500/20"
            : 
              "bg-slate-50 border border-slate-200 text-slate-600 ring-1 ring-slate-200/80 " +
              "dark:bg-white/5 dark:border-white/10 dark:text-white/80 dark:ring-white/10"
        }`}
    >
      {!isExpired && !isResetting && (
        <motion.div
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear", repeatDelay: 3 }}
          className="absolute inset-0 pointer-events-none hidden dark:block
            bg-linear-to-r from-transparent via-white/5 to-transparent"
        />
      )}

      <motion.div
        animate={
          isExpired
            ? { scale: [1, 1.15, 1] }
            : isResetting
            ? { rotate: 360, scale: [1, 1.1, 1] }
            : { rotate: 360 }
        }
        transition={
          isExpired
            ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
            : { duration: isResetting ? 0.6 : 3, repeat: Infinity, ease: "linear" }
        }
        className="shrink-0 relative z-10"
      >
        <RefreshCw
          size={15}
          className={
            isExpired
              ? "text-red-500 dark:text-red-400"
              : isResetting
              ? "text-emerald-500 dark:text-emerald-400"
              : "text-slate-400 dark:text-white/50"
          }
        />
      </motion.div>

      <span className="font-medium relative z-10">
        {isExpired ? (
          <span className="font-semibold text-red-600 dark:text-red-400 transition-colors duration-300">
            Plan has expired
          </span>
        ) : isResetting ? (
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 transition-colors duration-300">
            Resetting now…
          </span>
        ) : (
          <>
            <span className="text-slate-500 dark:text-white/50 transition-colors duration-300">
              Monthly reset in{" "}
            </span>
            <strong className="font-black text-slate-700 dark:text-white transition-colors duration-300">
              {timeLeft}
            </strong>
          </>
        )}
      </span>
    </motion.div>
  );
};

export default MonthlyResetCountdown;