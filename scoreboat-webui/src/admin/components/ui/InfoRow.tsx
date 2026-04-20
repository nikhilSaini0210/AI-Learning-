import type { FC, ReactNode } from "react";

interface Props {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
}

const InfoRow: FC<Props> = ({ label, value, icon }) => (
  <div className="flex items-start gap-3 py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
    {icon && (
      <div className="text-gray-400 dark:text-gray-500 mt-0.5">{icon}</div>
    )}
    <div className="flex-1 min-w-0">
      <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
        {label}
      </dt>
      <dd className="text-sm text-gray-900 dark:text-gray-100 wrap-break-word">
        {value}
      </dd>
    </div>
  </div>
);

export default InfoRow;
