import { type FC, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
}

const Card: FC<Props> = ({ children, className = "" }) => {
  return (
    <div
      className={`
        rounded-lg sm:rounded-2xl md:rounded-3xl
        p-4 sm:p-6 md:p-8
        bg-white
        dark:bg-linear-to-br dark:from-slate-800 dark:to-slate-900
        shadow-lg
        text-gray-900 dark:text-white
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default Card;
