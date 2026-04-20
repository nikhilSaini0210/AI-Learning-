import type { FC } from "react";

interface DividerProps {
  className?: string;
}

const Divider: FC<DividerProps> = ({ className = "" }) => {
  return (
    <div
      className={`w-full h-px  bg-gray-200 dark:bg-gray-700/80 ${className}`}
    />
  );
};

export default Divider;
