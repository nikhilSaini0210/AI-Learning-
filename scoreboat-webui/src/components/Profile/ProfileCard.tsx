import type { FC } from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  delay?: string;
}

const ProfileCard: FC<CardProps> = ({
  children,
  className = "",
  delay = "",
}) => (
  <div
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 
                rounded-xl shadow-xl overflow-hidden transition-all duration-300 
                hover:shadow-2xl hover:scale-[1.01] opacity-0 animate-fade-in ${delay} ${className}`}
  >
    {children}
  </div>
);

export default ProfileCard;
