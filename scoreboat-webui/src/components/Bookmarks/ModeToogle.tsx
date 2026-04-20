import { Grid, List } from "lucide-react";
import { type FC } from "react";

interface Props {
  viewMode: "grid" | "list";
  setViewMode: (mode: "grid" | "list") => void;
}

const ModeToogle: FC<Props> = ({ viewMode, setViewMode }) => {
  return (
    <div className="flex w-full sm:w-auto h-[52px] bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden">
      <button
        onClick={() => setViewMode("grid")}
        className={`flex-1 sm:flex-none px-4 transition-colors flex items-center justify-center ${
          viewMode === "grid"
            ? "bg-indigo-600 text-white"
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        }`}
      >
        <Grid className="w-5 h-5" />
      </button>

      <button
        onClick={() => setViewMode("list")}
        className={`flex-1 sm:flex-none px-4 transition-colors flex items-center justify-center ${
          viewMode === "list"
            ? "bg-indigo-600 text-white"
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        }`}
      >
        <List className="w-5 h-5" />
      </button>
    </div>
  );
};

export default ModeToogle;
