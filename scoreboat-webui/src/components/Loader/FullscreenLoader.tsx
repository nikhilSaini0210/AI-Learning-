import { Loader2 } from "lucide-react";
import type { FC } from "react";

interface LoaderProps {
  isLoading: boolean;
  message?: string;
}

const FullscreenLoader: FC<LoaderProps> = ({
  isLoading,
  message = "Loading...",
}) => {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-4">
        <Loader2 className="w-12 h-12 text-purple-600 dark:text-purple-400 animate-spin" />
        <p className="text-gray-700 dark:text-gray-300 font-medium">
          {message}
        </p>
      </div>
    </div>
  );
};

export default FullscreenLoader;
