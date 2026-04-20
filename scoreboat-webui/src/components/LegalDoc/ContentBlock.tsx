import { type FC, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

const ContentBlock: FC<Props> = ({ children }) => {
  return (
    <div className="text-gray-700 dark:text-gray-300 space-y-3 leading-relaxed">
      {children}
    </div>
  );
};

export default ContentBlock;
