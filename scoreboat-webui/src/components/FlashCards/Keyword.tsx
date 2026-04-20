import type { FC } from "react";

interface KeywordProps {
  children: React.ReactNode;
}

const Keyword: FC<KeywordProps> = ({ children }) => {
  return (
    <span
      className="
        inline-block px-4 py-1.5 rounded-full text-sm font-medium
        bg-slate-100 text-slate-700
        dark:bg-slate-700 dark:text-slate-200
         capitalize
      "
    >
      {children}
    </span>
  );
};

export default Keyword;
