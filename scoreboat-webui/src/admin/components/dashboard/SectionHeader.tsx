import React from "react";
import { type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

interface SectionHeaderProps {
  title: string;
  icon: LucideIcon;
  subtitle?: string;
  iconColor?: string;
  accentColor?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  icon: Icon,
  subtitle,
  iconColor = "text-blue-600 dark:text-blue-400",
  accentColor = "bg-blue-600",
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="flex items-center gap-4 mb-6"
    >
      <div className={`w-1.5 h-12 ${accentColor} rounded-full`} />
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800">
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default SectionHeader;
