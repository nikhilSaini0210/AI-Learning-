import { useState, type FC } from "react";
import type { Subscription } from "../../types";
import { AnimatePresence, motion } from "framer-motion";
import PlanBadge from "./PlanBadge";
import { formatDateUTC } from "../../admin/utils/formatted";
import ExpiryWarning from "./ExpiryWarning";
import AnimatedUsageBar from "./AnimatedUsageBar";
import MonthlyResetCountdown from "./MonthlyResetCountdown";
import CircularProgress from "./CircularProgress";
import WeeklyResetCountdown from "./WeeklyResetCountdown";

interface Props {
  subscription: Subscription;
  onUpgradePlan: () => void;
}

const TABS = ["Exams", "Mock Tests", "Flashcards"] as const;

type PlanType = "FREE" | "TRY" | "PRO";

const PLAN_THEMES: Record<
  PlanType,
  {
    card: string;
    header: string;
    planName: string;
    muted: string;
    dateText: string;
    panel: string;
    tabBar: string;
    tabActive: string;
    tabInactive: string;
    divider: string;
    priceText: string;
    upgradeBtn: string;
    badge: string;
    icon: string;
    glow1: string;
    glow2: string;
    glow3: string;
    pulseDot: string;
  }
> = {
  // ────────────────────────── FREE ──────────────────────────────────────────
  FREE: {
    card:
      "bg-white border border-slate-200 shadow-xl shadow-slate-200/60 " +
      "dark:bg-gradient-to-br dark:from-[#0f172a] dark:via-[#1e293b] dark:to-[#0f172a] " +
      "dark:border-slate-700/50 dark:shadow-slate-900/80",

    header:
      "bg-slate-50 border border-slate-200 " +
      "dark:bg-slate-800/60 dark:border-slate-700/50",

    planName:
      "text-slate-800 " +
      "dark:text-white",

    muted:
      "text-slate-500 " +
      "dark:text-slate-400",

    dateText:
      "text-slate-700 " +
      "dark:text-slate-300",

    panel:
      "bg-slate-50 border border-slate-200 " +
      "dark:bg-slate-800/40 dark:border-slate-700/40",

    tabBar:
      "bg-slate-100 " +
      "dark:bg-slate-800/60",

    tabActive:
      "bg-white text-slate-800 shadow-md shadow-slate-300/50 border border-slate-200 " +
      "dark:bg-slate-600/80 dark:text-white dark:shadow-slate-900/50 dark:border-slate-500/50",

    tabInactive:
      "text-slate-500 hover:text-slate-700 hover:bg-white/70 " +
      "dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700/60",

    divider:
      "border-slate-200 " +
      "dark:border-slate-700/50",

    priceText:
      "text-slate-800 " +
      "dark:text-white",

    upgradeBtn:
      "bg-slate-800 text-white hover:bg-slate-700 shadow-md shadow-slate-300/40 " +
      "dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 dark:shadow-slate-900/60",

    badge:
      "bg-slate-100 text-slate-700 border border-slate-200 " +
      "dark:bg-slate-700/80 dark:text-slate-200 dark:border-slate-600/50",

    icon:
      "text-slate-400 " +
      "dark:text-slate-400",

    glow1: "dark:bg-blue-700/20",
    glow2: "dark:bg-indigo-600/15",
    glow3: "dark:bg-blue-500/10",
    pulseDot: "",
  },

  // ────────────────────────── TRY ───────────────────────────────────────────
  TRY: {
    card:
      "bg-gradient-to-br from-amber-50 via-white to-orange-50 border border-amber-200 shadow-xl shadow-amber-100/80 " +
      "dark:bg-gradient-to-br dark:from-[#1c1000] dark:via-[#2d1a00] dark:to-[#1a0c00] " +
      "dark:border-amber-800/40 dark:shadow-amber-950/80",

    header:
      "bg-amber-50 border border-amber-200/70 " +
      "dark:bg-amber-900/30 dark:border-amber-700/40",

    planName:
      "bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent " +
      "dark:from-amber-400 dark:to-orange-400",

    muted:
      "text-amber-700/80 " +
      "dark:text-amber-400/70",

    dateText:
      "text-amber-800 " +
      "dark:text-amber-300",

    panel:
      "bg-amber-50/80 border border-amber-200/60 " +
      "dark:bg-amber-900/20 dark:border-amber-700/30",

    tabBar:
      "bg-amber-100/80 " +
      "dark:bg-amber-900/40",

    tabActive:
      "bg-white text-amber-800 shadow-md shadow-amber-200/60 border border-amber-200 " +
      "dark:bg-amber-600/40 dark:text-amber-100 dark:shadow-amber-900/60 dark:border-amber-500/40",

    tabInactive:
      "text-amber-600/70 hover:text-amber-700 hover:bg-white/60 " +
      "dark:text-amber-400/60 dark:hover:text-amber-200 dark:hover:bg-amber-700/30",

    divider:
      "border-amber-200/70 " +
      "dark:border-amber-700/40",

    priceText:
      "bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent " +
      "dark:from-amber-400 dark:to-orange-400",

    upgradeBtn:
      "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-md shadow-amber-300/50 " +
      "dark:from-amber-500 dark:to-orange-500 dark:hover:from-amber-400 dark:hover:to-orange-400 dark:shadow-amber-900/60",

    badge:
      "bg-amber-100 text-amber-700 border border-amber-200 " +
      "dark:bg-amber-700/40 dark:text-amber-200 dark:border-amber-600/40",

    icon:
      "text-amber-500 " +
      "dark:text-amber-400",

    glow1: "dark:bg-amber-600/25",
    glow2: "dark:bg-orange-600/20",
    glow3: "dark:bg-yellow-500/15",
    pulseDot: "",
  },

  // ────────────────────────── PRO ───────────────────────────────────────────
  PRO: {
    card:
      "bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 border border-violet-200 shadow-xl shadow-violet-100/80 " +
      "dark:bg-gradient-to-br dark:from-[#08001a] dark:via-[#120028] dark:to-[#0a0015] " +
      "dark:border-violet-800/40 dark:shadow-violet-950/90",

    header:
      "bg-violet-50 border border-violet-200/70 " +
      "dark:bg-violet-900/30 dark:border-violet-700/40",

    planName:
      "bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent " +
      "dark:from-violet-400 dark:to-fuchsia-400",

    muted:
      "text-violet-600/80 " +
      "dark:text-violet-400/70",

    dateText:
      "text-violet-800 " +
      "dark:text-violet-300",

    panel:
      "bg-violet-50/80 border border-violet-200/60 " +
      "dark:bg-violet-900/20 dark:border-violet-700/30",

    tabBar:
      "bg-violet-100/80 " +
      "dark:bg-violet-900/40",

    tabActive:
      "bg-white text-violet-800 shadow-md shadow-violet-200/60 border border-violet-200 " +
      "dark:bg-violet-600/40 dark:text-violet-100 dark:shadow-violet-900/60 dark:border-violet-500/40",

    tabInactive:
      "text-violet-500/70 hover:text-violet-700 hover:bg-white/60 " +
      "dark:text-violet-400/60 dark:hover:text-violet-200 dark:hover:bg-violet-700/30",

    divider:
      "border-violet-200/70 " +
      "dark:border-violet-700/40",

    priceText:
      "bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent " +
      "dark:from-violet-400 dark:to-fuchsia-400",

    upgradeBtn:
      "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-700 hover:to-fuchsia-700 shadow-md shadow-violet-300/50 " +
      "dark:from-violet-500 dark:to-fuchsia-500 dark:hover:from-violet-400 dark:hover:to-fuchsia-400 dark:shadow-violet-950/70",

    badge:
      "bg-violet-100 text-violet-700 border border-violet-200 " +
      "dark:bg-violet-700/40 dark:text-violet-200 dark:border-violet-600/40",

    icon:
      "text-violet-500 " +
      "dark:text-violet-400",

    glow1: "dark:bg-violet-700/30",
    glow2: "dark:bg-fuchsia-600/25",
    glow3: "dark:bg-purple-500/20",
    pulseDot:
      "bg-violet-500 dark:bg-violet-400 shadow-lg shadow-violet-500/50 dark:shadow-violet-400/60",
  },
};

const PLAN_ICONS: Record<PlanType, string> = {
  FREE: "◈",
  TRY: "◆",
  PRO: "✦",
};

const TIER_LABEL: Record<PlanType, string> = {
  FREE: "◈ Free — Basic Access",
  TRY: "◆ Trial — Limited Access",
  PRO: "✦ Premium — Full Access",
};

const SubscriptionDashboard: FC<Props> = ({ subscription, onUpgradePlan }) => {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Exams");

  const isPaid =
    (subscription.examsPerMonth ?? 0) > 0 ||
    (subscription.mockTestsPerMonth ?? 0) > 0;

  const isUpgrade =
    subscription.planType === "FREE" || subscription.planType === "TRY";

  const planType = (subscription.planType as PlanType) ?? "FREE";
  const t = PLAN_THEMES[planType] ?? PLAN_THEMES.FREE;
  const planIcon = PLAN_ICONS[planType];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className={`relative w-full rounded-2xl sm:rounded-3xl overflow-hidden transition-colors duration-300 ${t.card}`}
      style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-32 -right-32 w-80 h-80 rounded-full blur-3xl transition-colors duration-300 ${t.glow1}`} />
        <div className={`absolute -bottom-40 -left-40 w-96 h-96 rounded-full blur-3xl transition-colors duration-300 ${t.glow2}`} />
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-3xl transition-colors duration-300 ${t.glow3}`} />
        <div
          className="absolute inset-0 opacity-0 dark:opacity-[0.035] transition-opacity duration-300"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)," +
              "linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative z-10 p-5 sm:p-6 lg:p-8">

        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between
            gap-4 mb-5 rounded-2xl p-4 transition-colors duration-300 ${t.header}`}
        >
          <div className="flex items-center gap-3">
            <motion.div
              animate={
                planType === "PRO"
                  ? { rotate: 360, scale: [1, 1.2, 1] }
                  : { scale: [1, 1.12, 1] }
              }
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className={`text-2xl select-none transition-colors duration-300 ${t.icon}`}
            >
              {planIcon}
            </motion.div>
            <div>
              <p className={`text-[11px] uppercase tracking-widest font-semibold mb-0.5 transition-colors duration-300 ${t.muted}`}>
                Current Plan
              </p>
              <p className={`text-2xl sm:text-3xl font-black tracking-tight transition-colors duration-300 ${t.planName}`}>
                {subscription.planType}
              </p>
            </div>
          </div>

          <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3 sm:gap-1.5">
            <PlanBadge plan={subscription.planType} />
            <p className={`text-[11px] transition-colors duration-300 ${t.muted}`}>
              Valid till:{" "}
              <span className={`font-semibold transition-colors duration-300 ${t.dateText}`}>
                {formatDateUTC(subscription.expiryDate)}
              </span>
            </p>
          </div>
        </div>

        <ExpiryWarning
          expiryDate={subscription.expiryDate}
          startDate={subscription.startDate}
        />

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">

          <div className="flex flex-col gap-4">

            <div className={`rounded-2xl p-5 transition-colors duration-300 ${t.panel}`}>
              <p className={`text-[11px] uppercase tracking-widest font-semibold mb-4 transition-colors duration-300 ${t.muted}`}>
                Overall Usage
              </p>
              <div className="flex justify-around items-center gap-4">
                <CircularProgress
                  label="Exams"
                  used={subscription.examsUsed}
                  limit={subscription.totalExams}
                  duration={1.5}
                />
                <div className={`w-px h-16 border-l transition-colors duration-300 ${t.divider}`} />
                <CircularProgress
                  label="Mock Tests"
                  used={subscription.mockTestsUsed}
                  limit={subscription.totalMockTests}
                  duration={1.5}
                />
              </div>
            </div>
            <div className={`rounded-2xl p-4 flex-1 transition-colors duration-300 ${t.panel}`}>
              <p className={`text-[11px] uppercase tracking-widest font-semibold mb-3 transition-colors duration-300 ${t.muted}`}>
                Exam Formats
              </p>
              <div className="flex flex-wrap gap-2">
                {subscription.questionFormats.length > 0 ? (
                  subscription.questionFormats.map((fmt, i) => (
                    <motion.span
                      key={fmt}
                      initial={{ opacity: 0, scale: 0.82 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.055, duration: 0.25 }}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors duration-300 ${t.badge}`}
                    >
                      {fmt}
                    </motion.span>
                  ))
                ) : (
                  <span className={`text-sm transition-colors duration-300 ${t.muted}`}>
                    No formats available
                  </span>
                )}
              </div>
            </div>
            <div className={`rounded-2xl p-4 flex items-center justify-between gap-4 transition-colors duration-300 ${t.panel}`}>
              <div>
                <p className={`text-[11px] uppercase tracking-widest font-semibold mb-1 transition-colors duration-300 ${t.muted}`}>
                  Plan Price
                </p>
                <div className="flex items-baseline gap-0.5">
                  <span className={`text-3xl sm:text-4xl font-black transition-colors duration-300 ${t.priceText}`}>
                    ₹{subscription.price ?? 0}
                  </span>
                  <span className={`text-sm font-medium ml-0.5 transition-colors duration-300 ${t.muted}`}>
                    .00
                  </span>
                </div>
              </div>

              {isUpgrade && (
                <motion.button
                  whileHover={{ scale: 1.05, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onUpgradePlan}
                  className={`shrink-0 px-5 py-2.5 rounded-xl text-sm font-bold
                    transition-all duration-300 ${t.upgradeBtn}`}
                >
                  Upgrade ↑
                </motion.button>
              )}
            </div>
          </div>

          <div className={`rounded-2xl p-5 flex flex-col transition-colors duration-300 ${t.panel}`}>

            <div className={`flex gap-1.5 p-1 rounded-xl mb-5 transition-colors duration-300 ${t.tabBar}`}>
              {TABS.map((tab) => (
                <motion.button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  whileTap={{ scale: 0.97 }}
                  className={`flex-1 px-2 py-2 rounded-lg text-xs sm:text-sm font-semibold
                    transition-all duration-300 ${
                      activeTab === tab ? t.tabActive : t.tabInactive
                    }`}
                >
                  {tab}
                </motion.button>
              ))}
            </div>

            <div className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="min-h-45"
                >
                  {isPaid ? (
                    <>
                      {activeTab === "Exams" && (
                        <>
                          <AnimatedUsageBar
                            label="Monthly Exams"
                            used={subscription.examsUsedThisMonth ?? 0}
                            limit={subscription.examsPerMonth ?? 0}
                          />
                          <MonthlyResetCountdown
                            startDate={subscription.startDate}
                            expiryDate={subscription.expiryDate}
                          />
                        </>
                      )}
                      {activeTab === "Mock Tests" && (
                        <>
                          <AnimatedUsageBar
                            label="Monthly Mock Tests"
                            used={subscription.mockTestsUsedThisMonth ?? 0}
                            limit={subscription.mockTestsPerMonth ?? 0}
                          />
                          <MonthlyResetCountdown
                            startDate={subscription.startDate}
                            expiryDate={subscription.expiryDate}
                          />
                        </>
                      )}
                      {activeTab === "Flashcards" && (
                        <>
                          <AnimatedUsageBar
                            label="Flashcards (This Week)"
                            used={subscription.flashCardsUsedThisWeek ?? 0}
                            limit={subscription.flashCardsPerWeek ?? 0}
                          />
                          <WeeklyResetCountdown startDate={subscription.startDate} />
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      {activeTab === "Exams" && (
                        <AnimatedUsageBar
                          label="Overall Exams"
                          used={subscription.examsUsed ?? 0}
                          limit={subscription.totalExams ?? 0}
                        />
                      )}
                      {activeTab === "Mock Tests" && (
                        <AnimatedUsageBar
                          label="Overall Mock Tests"
                          used={subscription.mockTestsUsed ?? 0}
                          limit={subscription.totalMockTests ?? 0}
                        />
                      )}
                      {activeTab === "Flashcards" && (
                        <>
                          <AnimatedUsageBar
                            label="Flashcards (This Week)"
                            used={subscription.flashCardsUsedThisWeek}
                            limit={subscription.flashCardsPerWeek}
                          />
                          <WeeklyResetCountdown startDate={subscription.startDate} />
                        </>
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className={`mt-4 pt-4 border-t flex items-center justify-between transition-colors duration-300 ${t.divider}`}>
              <p className={`text-[11px] uppercase tracking-widest font-semibold transition-colors duration-300 ${t.muted}`}>
                {TIER_LABEL[planType]}
              </p>
              {planType === "PRO" && t.pulseDot && (
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.1, 0.9] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className={`w-2 h-2 rounded-full ${t.pulseDot}`}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SubscriptionDashboard;