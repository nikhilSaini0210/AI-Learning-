import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";

interface Props {
  startDate: string | Date;
}

const WeeklyResetCountdown: React.FC<Props> = ({ startDate }) => {
  const [timeLeft, setTimeLeft] = useState("");
  const [daysPassed, setDaysPassed] = useState(0);

  const isResetting = timeLeft === "Resetting...";

  useEffect(() => {
    const start = new Date(startDate);
    const now = new Date();

    const getNextResetDate = () => {
      const diffMs = now.getTime() - start.getTime();
      const weeksPassed = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
      return new Date(
        start.getTime() + (weeksPassed + 1) * 7 * 24 * 60 * 60 * 1000,
      );
    };

    const interval = setInterval(() => {
      const resetDate = getNextResetDate();
      const diff = resetDate.getTime() - Date.now();

      if (diff <= 0) {
        setTimeLeft("Resetting...");
        return;
      }

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);

      // Calculate days passed in the current week

      const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
      const DAY_MS = 24 * 60 * 60 * 1000;

      const difference = now.getTime() - start.getTime();

      const currentWeek = Math.floor(difference / WEEK_MS);

      const weekStart = new Date(start.getTime() + currentWeek * WEEK_MS);
      const passed = Math.floor((now.getTime() - weekStart.getTime()) / DAY_MS);
      setDaysPassed(passed);

      setTimeLeft(`${d}d ${h}h ${m}m`);
    }, 1000);

    return () => clearInterval(interval);
  }, [startDate]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`mt-5 relative overflow-hidden flex items-center gap-3
        px-4 py-3 rounded-xl text-sm backdrop-blur-sm
        transition-colors duration-300
        ${
          isResetting
            ? "bg-emerald-50 border border-emerald-200 text-emerald-700 ring-1 ring-emerald-300/50 " +
              "dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-400 dark:ring-emerald-500/20"
            : "bg-slate-50 border border-slate-200 text-slate-600 ring-1 ring-slate-200/80 " +
              "dark:bg-white/5 dark:border-white/10 dark:text-white/80 dark:ring-white/10"
        }`}
    >
      {!isResetting && (
        <motion.div
          animate={{ x: ["-100%", "200%"] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "linear",
            repeatDelay: 3,
          }}
          className="absolute inset-0 pointer-events-none hidden dark:block
            bg-linear-to-r from-transparent via-white/5 to-transparent"
        />
      )}

      {!isResetting && (
        <div className="shrink-0 relative z-10 flex gap-0.5 items-center">
          {Array.from({ length: 7 }).map((_, i) => {
            const filled = i < daysPassed;
            return (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.35 + i * 0.04, duration: 0.25 }}
                className={`w-1 h-1 rounded-full transition-colors duration-300 ${
                  filled
                    ? "bg-slate-400 dark:bg-white/50"
                    : "bg-slate-200 dark:bg-white/15"
                }`}
              />
            );
          })}
        </div>
      )}

      <motion.div
        animate={
          isResetting ? { rotate: 360, scale: [1, 1.1, 1] } : { rotate: 360 }
        }
        transition={{
          duration: isResetting ? 0.6 : 3,
          repeat: Infinity,
          ease: "linear",
        }}
        className="shrink-0 relative z-10"
      >
        <RefreshCw
          size={15}
          className={
            isResetting
              ? "text-emerald-500 dark:text-emerald-400"
              : "text-slate-400 dark:text-white/50"
          }
        />
      </motion.div>

      <span className="font-medium relative z-10">
        {isResetting ? (
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 transition-colors duration-300">
            Resetting now…
          </span>
        ) : (
          <>
            <span className="text-slate-500 dark:text-white/50 transition-colors duration-300">
              Weekly reset in{" "}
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

export default WeeklyResetCountdown;
