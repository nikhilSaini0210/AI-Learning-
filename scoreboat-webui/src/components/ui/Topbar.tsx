import { type FC } from "react";
import ThemeToggle from "./ThemeToggle";

const Topbar: FC = () => {
  return (
    <div className="absolute top-4 left-0 right-0 max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/scoreboat.png"
            alt="ScoreBoat"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain"
          />
          <h1
            className="
                text-xl sm:text-2xl font-bold tracking-tight
                bg-clip-text text-transparent
                bg-linear-to-r from-indigo-600 via-purple-500 to-pink-500
              "
          >
            ScoreBoat
          </h1>
        </div>

        <ThemeToggle />
      </div>
    </div>
  );
};

export default Topbar;
