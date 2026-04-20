import { TrendingUp } from "lucide-react";
import { type FC } from "react";

interface BookmarkTabsProps {
  activeTab: "notes" | "details" | "content";
  setActiveTab: (tab: "notes" | "details" | "content") => void;
}

const BookmarkTabs: FC<BookmarkTabsProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="flex border-b border-gray-200 dark:border-gray-700">
      {/* <button
        onClick={() => setActiveTab("notes")}
        className={`flex-1 px-6 py-4 font-medium transition-colors ${
          activeTab === "notes"
            ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400"
            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
        }`}
      >
        <div className="flex items-center justify-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Notes
        </div>
      </button> */}
      <button
        onClick={() => setActiveTab("details")}
        className={`flex-1 px-6 py-4 font-medium transition-colors ${
          activeTab === "details"
            ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400"
            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
        }`}
      >
        <div className="flex items-center justify-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Details
        </div>
      </button>
    </div>
  );
};

export default BookmarkTabs;
