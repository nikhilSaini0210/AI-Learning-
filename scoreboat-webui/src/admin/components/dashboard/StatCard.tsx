import React from "react";
import { type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string | number;
    isPositive: boolean;
  };
  subtitle?: string;
  iconColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  delay?: number;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  iconColor = "text-blue-600 dark:text-blue-400",
  gradientFrom = "from-blue-500",
  gradientTo = "to-blue-600",
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="relative bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden group"
    >
      {/* Background Gradient on Hover */}
      <div
        className={`absolute inset-0 bg-linear-to-br ${gradientFrom} ${gradientTo} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
      />

      {/* Icon Background */}
      <div className="relative flex items-start justify-between mb-4">
        <div
          className={`p-3 rounded-xl bg-linear-to-br ${gradientFrom} ${gradientTo} bg-opacity-10 dark:bg-opacity-20`}
        >
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>

        {trend && (
          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
              trend.isPositive
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            }`}
          >
            <span>{trend.isPositive ? "↑" : "↓"}</span>
            <span>{Math.abs(Number(trend.value))}%</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
          {title}
        </p>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
          {typeof value === "number" ? value.toLocaleString() : value}
        </h3>
        {subtitle && (
          <p className="text-xs text-gray-500 dark:text-gray-500">{subtitle}</p>
        )}
      </div>

      {/* Bottom Accent Line */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r ${gradientFrom} ${gradientTo} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}
      />
    </motion.div>
  );
};

export default StatCard;
