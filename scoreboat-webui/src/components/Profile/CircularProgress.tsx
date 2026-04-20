import type { FC } from "react";
import { useEffect, useState } from "react";
import { motion, useMotionValue, animate } from "framer-motion";

interface Props {
  used: number;
  limit: number;
  label: string;
  duration?: number;
}

type ColorConfig = {
  stroke: string;         
  trackLight: string;     
  trackDark: string;     
  glowLight: string;      
  glowDark: string;       
  textLight: string;      
  textDark: string;       
  labelLight: string;     
  labelDark: string;    
};

const getColorConfig = (percent: number): ColorConfig => {
  if (percent >= 100 || percent >= 80) {
    return {
      stroke: "#ef4444",
      trackLight: "rgba(239,68,68,0.12)",
      trackDark: "rgba(239,68,68,0.18)",
      glowLight: "drop-shadow(0 0 6px rgba(239,68,68,0.35))",
      glowDark:  "drop-shadow(0 0 10px rgba(239,68,68,0.55))",
      textLight: "#dc2626",
      textDark:  "#fca5a5",
      labelLight: "#64748b",
      labelDark:  "rgba(255,255,255,0.6)",
    };
  }
  if (percent >= 50) {
    return {
      stroke: "#f59e0b",
      trackLight: "rgba(245,158,11,0.12)",
      trackDark: "rgba(245,158,11,0.15)",
      glowLight: "drop-shadow(0 0 6px rgba(245,158,11,0.35))",
      glowDark:  "drop-shadow(0 0 10px rgba(245,158,11,0.55))",
      textLight: "#d97706",
      textDark:  "#fcd34d",
      labelLight: "#64748b",
      labelDark:  "rgba(255,255,255,0.6)",
    };
  }
  return {
    stroke: "#10b981",
    trackLight: "rgba(16,185,129,0.10)",
    trackDark: "rgba(16,185,129,0.15)",
    glowLight: "drop-shadow(0 0 6px rgba(16,185,129,0.30))",
    glowDark:  "drop-shadow(0 0 10px rgba(16,185,129,0.50))",
    textLight: "#059669",
    textDark:  "#6ee7b7",
    labelLight: "#64748b",
    labelDark:  "rgba(255,255,255,0.6)",
  };
};

const useIsDark = () => {
  const [isDark, setIsDark] = useState(
    () =>
      typeof window !== "undefined" &&
      document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return isDark;
};

const CircularProgress: FC<Props> = ({
  used = 0,
  limit = 0,
  label,
  duration = 1.2,
}) => {
  const radius = 45;
  const stroke = 7;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  const safeUsed = Number(used) || 0;
  const safeLimit = Number(limit) || 0;
  const percent = safeLimit > 0 ? Math.min((safeUsed / safeLimit) * 100, 100) : 0;
  const offset = circumference - (percent / 100) * circumference;

  const progress = useMotionValue(0);
  const [displayPercent, setDisplayPercent] = useState(0);
  const isDark = useIsDark();

  useEffect(() => {
    const controls = animate(progress, percent, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => setDisplayPercent(Math.round(v)),
    });
    return () => controls.stop();
  }, [percent, duration, progress]);

  const colors = getColorConfig(percent);
  const trackFill = isDark ? colors.trackDark : colors.trackLight;
  const glowFilter = isDark ? colors.glowDark : colors.glowLight;
  const textFill   = isDark ? colors.textDark  : colors.textLight;
  const subLabelFill = isDark ? "rgba(255,255,255,0.35)" : "#94a3b8";

  return (
    <div className="flex flex-col items-center">
      <p
        className="text-xs sm:text-sm mb-3 text-center font-semibold
          text-slate-500 dark:text-white/60
          transition-colors duration-300"
      >
        {label}
      </p>

      <div className="relative">
        <svg height={radius * 2} width={radius * 2} overflow="visible">
          <circle
            stroke={trackFill}
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />

          <motion.circle
            stroke={colors.stroke}
            fill="transparent"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration, ease: "easeInOut" }}
            style={{
              transform: "rotate(-90deg)",
              transformOrigin: "50% 50%",
              filter: glowFilter,
            }}
          />

          <text
            x="50%"
            y="44%"
            dy=".35em"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill={textFill}
            style={{ transition: "fill 0.3s" }}
          >
            {displayPercent}%
          </text>

          <text
            x="50%"
            y="66%"
            dy=".35em"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="500"
            fill={subLabelFill}
            style={{ transition: "fill 0.3s" }}
          >
            {safeUsed}/{safeLimit}
          </text>
        </svg>

        {percent >= 75 && (
          <motion.div
            animate={{ opacity: [0.3, 0.7, 0.3], scale: [0.92, 1.04, 0.92] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              boxShadow: `0 0 16px 2px ${colors.stroke}${isDark ? "55" : "30"}`,
            }}
          />
        )}
      </div>
    </div>
  );
};

export default CircularProgress;