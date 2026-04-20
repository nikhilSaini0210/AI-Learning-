import { type FC } from "react";

interface Props {
  isColored?: boolean;
  title: string;
  subtitle?: string;
}

const Header: FC<Props> = ({ isColored = false, title, subtitle }) => {
  return (
    <div className="text-center mb-8 sm:mb-12">
      <h1
        className={`text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 
        ${
          isColored
            ? "text-transparent bg-clip-text bg-linear-to-r from-blue-600 via-purple-500 to-pink-500 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400"
            : "text-gray-900 dark:text-white"
        }`}
      >
        {title}
      </h1>
      <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
        {subtitle}
      </p>
    </div>
  );
};

export default Header;
