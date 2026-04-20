import { type FC, type ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "outline";
}

const Badge: FC<BadgeProps> = ({ children, variant = "default" }) => {
  const variants = {
    default: "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900",
    outline:
      "bg-transparent border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${variants[variant]}`}
    >
      {children}
    </span>
  );
};

export default Badge;
