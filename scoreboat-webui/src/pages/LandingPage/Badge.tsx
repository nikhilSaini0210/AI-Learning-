import type { FC, ReactNode } from "react";

interface Props {
  children: ReactNode;
  variant?: "blue" | "green" | "purple" | "orange";
  className?: string;
}

const Badge: FC<Props> = ({ children, variant = "blue", className = "" }) => {
  const variants = {
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    green:
      "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    purple:
      "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
    orange:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full text-sm font-medium
      px-3 py-1
      ${variants[variant]}
      ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
