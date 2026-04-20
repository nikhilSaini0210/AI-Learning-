import type { FC, ReactNode } from "react";
import type { ModalType } from "../../types";

interface Props {
  children: ReactNode;
  variant?: ModalType | "secondary" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const Badge: FC<Props> = ({
  children,
  variant = "default",
  size = "md",
  className = "",
}) => {
  const variants = {
    success:
      "bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-100",
    danger: "bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-100",
    warning:
      "bg-yellow-200 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
    info: "bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-100",
    secondary:
      "bg-purple-200 text-purple-800 dark:bg-purple-900 dark:text-purple-100",
    outline:
      "border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-200",
    default:
      "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-[11px]",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-sm",
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1 
        rounded-full font-medium 
        transition-all duration-200
        ${variants[variant as keyof typeof variants]}
        ${sizes[size]}
        ${className}
      `}
    >
      {children}
    </span>
  );
};

export default Badge;
