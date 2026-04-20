import { type FC } from "react";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/Loader/Loader";
import { Navigate } from "react-router-dom";

const RootRedirect: FC = () => {
  const { isAuthenticated, isLoading, userInfo, hasRole } = useAuth();
  const user = userInfo?.user;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <Loader />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (hasRole("admin")) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (user?.isVerified && !user?.course) {
    return <Navigate to="/selection-course" replace />;
  }

  if (user?.isVerified && !user?.exam) {
    return <Navigate to="/exam-selection" replace />;
  }

  return <Navigate to="/profile" replace />;
};

export default RootRedirect;
