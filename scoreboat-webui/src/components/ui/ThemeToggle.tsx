import type { FC } from "react";
import { useTheme } from "../../hooks/useTheme";
import { Moon, Sun } from "lucide-react";

const ThemeToggle: FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-lg transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm shadow-lg"
      aria-label="Toggle theme"
    >
      {theme === "light" ? (
        <Moon className="w-5 h-5 text-gray-700 transition-transform hover:scale-110 hover:rotate-12" />
      ) : (
        <Sun className="w-5 h-5 text-yellow-400 transition-transform hover:scale-110 hover:rotate-12" />
      )}
    </button>
  );
};

export default ThemeToggle;
