import { type FC } from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

const NotFoundPage: FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center py-6 -mt-25">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-6xl sm:text-7xl md:text-9xl font-extrabold text-gray-600 dark:text-gray-300">
          404
        </h1>

        <h2 className="mt-4 text-2xl sm:text-2xl md:text-3xl font-semibold text-gray-900 dark:text-white">
          Page Not Found
        </h2>

        <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
          The page you're looking for doesn't exist or has been moved. Check the
          URL or return to the dashboard.
        </p>

        <div className="mt-8 flex justify-center">
          <Link to="/dashboard" aria-label="Go to dashboard">
            <Button className="px-6 py-2">Go to Dashboard</Button>
          </Link>
        </div>
        <p className="mt-6 text-xs text-gray-600 dark:text-gray-400">
          If you think this is an error, contact support or try refreshing the
          page.
        </p>
      </div>
    </div>
  );
};

export default NotFoundPage;
