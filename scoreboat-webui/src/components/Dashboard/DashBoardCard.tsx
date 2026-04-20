import { type FC, type ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

const DashBoardCard: FC<CardProps> = ({ children, className = "" }) => {
  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
};

export default DashBoardCard;
