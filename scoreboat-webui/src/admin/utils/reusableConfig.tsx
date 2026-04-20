import { CircleCheck, Ban, Clock } from "lucide-react";

export const getStatusConfig = (userStatus: string) => {
  switch (userStatus) {
    case "active":
      return {
        color: "emerald",
        icon: <CircleCheck className="w-7 h-7" />,
        label: "Active",
        description: "User account is active and operational",
      };

    case "blocked":
      return {
        color: "rose",
        icon: <Ban className="w-7 h-7" />,
        label: "Blocked",
        description: "User account is currently blocked",
      };

    case "inactive":
      return {
        color: "amber",
        icon: <Clock className="w-7 h-7" />,
        label: "Inactive",
        description: "User account is temporarily inactive",
      };

    default:
      return {
        color: "gray",
        icon: <Clock className="w-7 h-7" />,
        label: "Unknown",
        description: "User status is unknown",
      };
  }
};
