import React from "react";
import type { User } from "../../types";
import Card from "../ui/Card";
import { Calendar, Clock } from "lucide-react";
import InfoRow from "../ui/InfoRow";
import { formatDateUTC } from "../../utils/formatted";

interface Props {
  user: User;
}

const ActivityTimeline: React.FC<Props> = ({ user }) => {
  return (
    <Card className="p-6 lg:col-span-2">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
        Activity Timeline
      </h3>
      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
        <InfoRow
          label="Created At"
          value={formatDateUTC(user.createdAt)}
          icon={<Calendar className="w-4 h-4" />}
        />
        <InfoRow
          label="Last Login"
          value={formatDateUTC(user.lastLogin)}
          icon={<Calendar className="w-4 h-4" />}
        />
        <InfoRow
          label="Verified At"
          value={formatDateUTC(user.verifiedAt)}
          icon={<Calendar className="w-4 h-4" />}
        />
        <InfoRow
          label="Updated At"
          value={formatDateUTC(user.updatedAt)}
          icon={<Calendar className="w-4 h-4" />}
        />
      </dl>
    </Card>
  );
};

export default ActivityTimeline;
