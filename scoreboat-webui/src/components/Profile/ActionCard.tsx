import { ChevronRight, type LucideIcon } from "lucide-react";
import type { FC } from "react";

interface ActionCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  value?: string;
  onClick: () => void;
  badge?: number | null;
}

const ActionCard: FC<ActionCardProps> = ({
  icon: Icon,
  title,
  description,
  value,
  onClick,
  badge,
}) => (
  <button
    onClick={onClick}
    className="w-full p-5 text-left bg-linear-to-br from-gray-50 to-gray-100 
               dark:from-gray-700 dark:to-gray-800 rounded-xl border border-gray-200 
               dark:border-gray-600 transition-all duration-300 hover:shadow-lg 
               hover:scale-[1.02] hover:border-indigo-400 dark:hover:border-indigo-500 
               focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
               active:scale-[0.98]"
  >
    <div className="flex items-start justify-between">
      <div className="flex items-start gap-4 flex-1">
        <div
          className="w-12 h-12 rounded-lg bg-linear-to-br from-indigo-500 to-purple-600 
                        flex items-center justify-center text-white shrink-0
                        transform transition-transform duration-300 group-hover:scale-110 
                        group-hover:rotate-6"
        >
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h4
            className="font-semibold text-gray-900 dark:text-white mb-1 
                         transition-colors duration-200"
          >
            {title}
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            {description}
          </p>
          {value && (
            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 truncate capitalize">
              {value}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 ml-2">
        {badge && (
          <span
            className="px-2 py-1 text-xs font-medium bg-indigo-100 dark:bg-indigo-900 
                         text-indigo-800 dark:text-indigo-200 rounded-full animate-pulse"
          >
            {badge}
          </span>
        )}
        <ChevronRight
          className="w-5 h-5 text-gray-400 transition-transform duration-300 
                                 group-hover:translate-x-1"
        />
      </div>
    </div>
  </button>
);

export default ActionCard;
