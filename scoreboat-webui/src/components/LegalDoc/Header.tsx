import type { LucideIcon } from "lucide-react";
import { type FC } from "react";

interface Props {
  title: string;
  icon: LucideIcon;
}

const Header: FC<Props> = ({ title, icon: Icon }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg mb-6 overflow-hidden">
      <div
        className={`flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2 bg-blue-600 text-white `}
      >
        <Icon className="w-5 h-5" />
        <span>{title}</span>
      </div>
    </div>
  );
};

export default Header;
