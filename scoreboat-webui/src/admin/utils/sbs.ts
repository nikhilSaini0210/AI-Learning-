import { User, UserStar, type LucideIcon } from "lucide-react";

export const ROLE_STYLES: Record<
  string,
  {
    label: string;
    variant: "info" | "success" | "danger" | "warning" | "secondary";
    icon: LucideIcon;
  }
> = {
  admin: {
    label: "Admin",
    variant: "danger",
    icon: UserStar,
  },
  student: {
    label: "Student",
    variant: "info",
    icon: User,
  },
};

type ColorVariant =
  | "blue"
  | "purple"
  | "green"
  | "orange"
  | "teal"
  | "mode"
  | "payment";

export const getGradient = (variant: ColorVariant) => {
  const gradients: Record<ColorVariant, string> = {
    blue: "from-blue-500 to-cyan-500 dark:from-blue-600 dark:to-cyan-600",

    purple: "from-purple-500 to-pink-500 dark:from-purple-600 dark:to-pink-600",

    green:
      "from-green-500 to-emerald-500 dark:from-green-600 dark:to-emerald-600",

    orange: "from-orange-500 to-red-500 dark:from-orange-600 dark:to-red-600",

    teal: "from-teal-500 to-cyan-500 dark:from-teal-600 dark:to-cyan-600",

    mode: "from-gray-600 to-gray-700 dark:from-gray-500 dark:to-gray-600",

    payment:
      "from-blue-500 via-blue-600 to-indigo-700 dark:from-blue-700 dark:via-blue-800 dark:to-indigo-900",
  };

  return gradients[variant] || gradients.blue;
};

export const statusClasses: Record<string, string> = {
  SUCCESS:
    "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
  FAILED: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
  CANCELLED: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
  PENDING:
    "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400",
};

export const generateRandomPassword = () => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
  let password = "";
  password += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)];
  password += "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)];
  password += "0123456789"[Math.floor(Math.random() * 10)];
  password += "!@#$%^&*"[Math.floor(Math.random() * 8)];
  for (let i = password.length; i < 12; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  return password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
};
