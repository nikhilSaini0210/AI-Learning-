import { type FC } from "react";
import { Link, Outlet } from "react-router-dom";
import ThemeToggle from "../ui/ThemeToggle";

const SimpleLayout: FC = () => {

  return (
    <div className="h-screen flex flex-col bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-blue-950 dark:to-gray-900 transition-colors duration-200 overflow-hidden">
      <nav className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700 duration-200 shrink-0 h-16">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-full">
            <div className="flex items-center">
              <div className="flex items-center gap-2 sm:gap-3">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 sm:gap-3"
                >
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
                </Link>
              </div>
            </div>

            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide md:scrollbar-default">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default SimpleLayout;
