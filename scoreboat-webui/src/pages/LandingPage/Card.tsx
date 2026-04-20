import type { FC, ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

const Card: FC<Props> = ({ children, className = "", hover = true }) => {
  return (
    <div
      className={`
        rounded-2xl p-6 transition-all duration-300
        bg-white/90 dark:bg-gray-900/70
        border border-gray-200 dark:border-gray-800
        backdrop-blur
        ${
          hover
            ? "hover:shadow-xl dark:hover:shadow-blue-950/40 hover:-translate-y-1"
            : ""
        }
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default Card;
