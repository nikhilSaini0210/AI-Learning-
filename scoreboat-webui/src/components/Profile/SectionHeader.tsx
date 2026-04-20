import type { LucideIcon } from "lucide-react";
import type { FC } from "react";

interface SectionHeaderProps {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
}

const SectionHeader: FC<SectionHeaderProps> = ({
  icon: Icon,
  title,
  subtitle,
}) => (
  <div className="flex items-center gap-3 mb-6">
    {Icon && (
      <div
        className="w-10 h-10 rounded-lg bg-linear-to-br from-indigo-500 to-purple-600 
                      flex items-center justify-center text-white transform transition-transform 
                      duration-300 hover:scale-110 hover:rotate-3"
      >
        <Icon className="w-5 h-5" />
      </div>
    )}
    <div>
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>
      {subtitle && (
        <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
      )}
    </div>
  </div>
);

export default SectionHeader;
