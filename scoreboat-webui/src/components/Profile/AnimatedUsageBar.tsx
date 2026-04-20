import { motion } from "framer-motion";
import { calcPercent } from "../../utils/calculationUtils";
import LimitReachedAlert from "./LimitReachedAlert";

const AnimatedUsageBar = ({
  used,
  limit,
  label,
}: {
  used: number;
  limit: number;
  label: string;
}) => {
  const percent = calcPercent(used, limit);
  const reached = limit > 0 && used >= limit;

  const getBarColor = () => {
    if (reached || percent >= 100)
      return "bg-gradient-to-r from-red-400 to-red-500 dark:from-red-500 dark:to-red-400";
    if (percent >= 75)
      return "bg-gradient-to-r from-amber-400 to-orange-400 dark:from-amber-500 dark:to-orange-400";
    return "bg-gradient-to-r from-emerald-400 to-teal-400 dark:from-emerald-500 dark:to-teal-400";
  };

  const getPercentColor = () => {
    if (reached || percent >= 100)
      return "text-red-600 dark:text-red-400";
    if (percent >= 75)
      return "text-amber-600 dark:text-amber-400";
    return "text-emerald-600 dark:text-emerald-400";
  };

  return (
    <div>
      <p
        className="text-sm sm:text-base font-semibold mb-3
          text-slate-700 dark:text-white/90
          transition-colors duration-300"
      >
        {label}
      </p>

      <motion.div
        animate={reached ? { x: [-3, 3, -3, 3, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="h-3 rounded-full overflow-hidden backdrop-blur-sm
          bg-slate-200 ring-1 ring-slate-300/60
          dark:bg-white/10 dark:ring-white/10
          transition-colors duration-300"
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className={`h-full rounded-full relative ${getBarColor()}`}
        >
          <motion.div
            className="absolute inset-0 bg-linear-to-r from-transparent via-white/40 to-transparent"
            animate={{ x: ["-100%", "200%"] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
              repeatDelay: 1,
            }}
          />
        </motion.div>
      </motion.div>

      <div className="flex justify-between items-center mt-2.5">
        <p
          className="text-xs sm:text-sm
            text-slate-500 dark:text-white/60
            transition-colors duration-300"
        >
          <span
            className="font-bold
              text-slate-700 dark:text-white
              transition-colors duration-300"
          >
            {used}
          </span>
          {" "}/ {limit} used
        </p>
        <p
          className={`text-xs sm:text-sm font-bold transition-colors duration-300 ${getPercentColor()}`}
        >
          {percent.toFixed(0)}%
        </p>
      </div>

      <LimitReachedAlert show={reached} />
    </div>
  );
};

export default AnimatedUsageBar;