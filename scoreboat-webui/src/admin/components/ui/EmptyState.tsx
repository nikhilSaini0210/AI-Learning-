import type { LucideIcon } from "lucide-react";
import React from "react";
import Button from "../ui/Button";

type Variant = "primary" | "secondary" | "danger" | "success" | "ghost";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  buttonText?: string;
  onButtonClick?: () => void;
  iconColor?: string;
  variant?: Variant;
};

const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  buttonText,
  onButtonClick,
  iconColor = "text-gray-400",
  variant = "secondary",
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center bg-gray-50 dark:bg-gray-900 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
      <Icon className={`w-10 h-10 mb-2 ${iconColor}`} />

      <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
        {title}
      </p>

      {description && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {description}
        </p>
      )}

      {buttonText && onButtonClick && (
        <Button
          variant={variant}
          size="sm"
          className="mt-4"
          onClick={onButtonClick}
        >
          {buttonText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
