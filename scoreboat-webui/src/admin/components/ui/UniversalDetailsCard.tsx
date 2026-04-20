import React from "react";
import Card from "./Card";
import InfoRow from "./InfoRow";

type DetailItem = {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
};

type UniversalDetailsCardProps = {
  title: string;
  details: DetailItem[];
};

const UniversalDetailsCard: React.FC<UniversalDetailsCardProps> = ({
  title,
  details,
}) => {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        {title}
      </h3>

      <dl>
        {details.map((item, index) => (
          <InfoRow
            key={index}
            label={item.label}
            value={item.value}
            icon={item.icon}
          />
        ))}
      </dl>
    </Card>
  );
};

export default UniversalDetailsCard;
