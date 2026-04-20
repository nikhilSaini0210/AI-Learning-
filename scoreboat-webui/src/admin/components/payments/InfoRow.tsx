import type { LucideIcon } from "lucide-react";
import { type FC } from "react";

interface Props {
  icon: LucideIcon;
  label: string;
  value: string;
}

const InfoRow: FC<Props> = ({ icon: Icon, label, value }) => (
  <div className="flex items-center justify-between text-sm">
    <div className="flex items-center gap-2 text-gray-500">
      <Icon className="w-4 h-4" />
      {label}
    </div>
    <span className="font-medium text-gray-900 dark:text-white truncate max-w-[60%]">
      {value}
    </span>
  </div>
);

export default InfoRow;
