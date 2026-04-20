import type { Subscription } from "../../types";
import { motion } from "framer-motion";

const PlanBadge = ({ plan }: { plan: Subscription["planType"] }) => {
  const styles: Record<Subscription["planType"], string> = {
    FREE:
      "bg-slate-100 text-slate-700 border border-slate-300 shadow-sm " +
      "dark:bg-slate-700/90 dark:text-slate-200 dark:border-slate-600/50 dark:ring-1 dark:ring-slate-500/40",

    TRY:
      "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-300/50 " +
      "dark:from-amber-500 dark:to-orange-500 dark:shadow-lg dark:shadow-amber-600/50",

    PRO:
      "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-300/50 " +
      "dark:from-violet-500 dark:to-fuchsia-500 dark:shadow-lg dark:shadow-violet-600/60",
  };

  const glowAnimation: Record<Subscription["planType"], object> = {
    FREE: {},
    TRY: {
      boxShadow: [
        "0 0 0px rgba(245,158,11,0)",
        "0 0 18px rgba(245,158,11,0.55)",
        "0 0 0px rgba(245,158,11,0)",
      ],
    },
    PRO: {
      boxShadow: [
        "0 0 0px rgba(167,139,250,0)",
        "0 0 20px rgba(167,139,250,0.6)",
        "0 0 0px rgba(167,139,250,0)",
      ],
    },
  };

  return (
    <motion.span
      initial={{ scale: 0.78, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: 1,
        ...glowAnimation[plan],
      }}
      transition={{
        scale: { duration: 0.3, delay: 0.15 },
        opacity: { duration: 0.3, delay: 0.15 },
        boxShadow: {
          duration: 2.5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.6,
        },
      }}
      className={`inline-flex items-center px-4 py-1.5 rounded-full
        text-xs font-bold tracking-widest uppercase
        backdrop-blur-sm transition-colors duration-300
        ${styles[plan]}`}
    >
      {plan === "PRO" && (
        <motion.span
          animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="mr-1 text-[10px]"
        >
          ✦
        </motion.span>
      )}
      {plan === "TRY" && (
        <motion.span
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="mr-1 text-[10px]"
        >
          ◆
        </motion.span>
      )}

      {plan}
    </motion.span>
  );
};

export default PlanBadge;