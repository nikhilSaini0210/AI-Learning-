import { Trash2, ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Badge from "./Badge";
import { formatDateUTC } from "../../utils/formatted";

type UniversalEntityCardProps<T> = {
  data: T;

  title: string;
  idLabel: string;
  idValue: string;

  createdAt: string;
  updatedAt: string;

  isActive: boolean;

  icon: LucideIcon;
  iconBgColor: string;
  iconColor: string;

  onClick: (data: T) => void;
  onDelete?: (data: T) => void;
  deleted?: T;
};

const UniversalEntityCard = <T,>({
  data,
  title,
  idLabel,
  idValue,
  createdAt,
  updatedAt,
  isActive,
  icon: Icon,
  iconBgColor,
  iconColor,
  onClick,
  onDelete,
  deleted,
}: UniversalEntityCardProps<T>) => {
  return (
    <div
      onClick={() => onClick(data)}
      className="
        group relative p-5 rounded-2xl border 
        bg-linear-to-br from-white to-gray-50 
        dark:from-gray-900 dark:to-gray-800
        border-gray-200 dark:border-gray-700
        cursor-pointer
        transition-all duration-300 ease-out
        hover:-translate-y-1 hover:shadow-xl
      "
    >
      {onDelete && deleted && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(deleted);
          }}
          className="
            absolute top-3 right-3 w-8 h-8 rounded-full 
            bg-red-100 dark:bg-red-900/40 
            flex items-center justify-center 
            text-red-500 hover:text-red-700 
            opacity-100 sm:opacity-0 sm:group-hover:opacity-100 
            transition
          "
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}

      <div
        className={`w-11 h-11 rounded-full flex items-center justify-center mb-3 ${iconBgColor}`}
      >
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>

      <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
        {title}
      </h4>

      <p className="text-xs text-gray-500 dark:text-gray-400">
        {idLabel}: {idValue}
      </p>

      <div className="mt-3 space-y-1 text-xs text-gray-500 dark:text-gray-400">
        <p>
          Created:{" "}
          <span className="font-medium">{formatDateUTC(createdAt)}</span>
        </p>
        <p>
          Updated:{" "}
          <span className="font-medium">{formatDateUTC(updatedAt)}</span>
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Badge variant={isActive ? "success" : "danger"} size="sm">
          {isActive ? "Active" : "Inactive"}
        </Badge>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick(data);
          }}
          className="
            w-8 h-8 rounded-full 
            bg-gray-200 dark:bg-gray-700 
            flex items-center justify-center 
            text-gray-700 dark:text-white/70
            hover:text-gray-900 dark:hover:text-white
            transition
          "
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default UniversalEntityCard;
