import { type FC } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../Loader/Loader";

const ProtectedRoute: FC = () => {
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

  const onboardingRoutes = ["/selection-course", "/exam-selection"];
  const isOnboardingRoute = onboardingRoutes.includes(location.pathname);

  // if (user?.isVerified && !isOnboardingRoute) {
  if (!isOnboardingRoute) {
    if (!user?.course?.courseId) {
      return <Navigate to="/selection-course" replace />;
    }
    if (!user?.exam?.examId) {
      return <Navigate to="/exam-selection" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
