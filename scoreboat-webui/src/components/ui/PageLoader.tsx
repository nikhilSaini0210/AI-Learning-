import { type FC } from "react";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const PageLoader: FC = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-3"
      >
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
          Loading...
        </span>
      </motion.div>
    </div>
  );
};

export default PageLoader;
