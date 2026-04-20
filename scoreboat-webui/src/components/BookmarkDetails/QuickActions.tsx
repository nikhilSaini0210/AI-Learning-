import { ChevronRight, MessageCircle, Share2 } from "lucide-react";
import { type FC } from "react";

interface QuickActionsProps {
  setActiveTab: (tab: "notes" | "details" | "content") => void;
}

const QuickActions: FC<QuickActionsProps> = ({ setActiveTab }) => {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-xl opacity-0 animate-fade-in delay-400">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Quick Actions
      </h3>
      <div className="space-y-3">
        <button className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors font-medium">
          <span className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Add Notes
          </span>
          <ChevronRight className="w-5 h-5" />
        </button>
        <button
          onClick={() => setActiveTab("notes")}
          className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors font-medium"
        >
          <span className="flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            Share
          </span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default QuickActions;
