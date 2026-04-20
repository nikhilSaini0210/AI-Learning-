import { useCallback, useEffect, useState, type FC } from "react";
import { useAuth } from "../../hooks/useAuth";
import Header from "../../components/ui/Header";
import { Play, X } from "lucide-react";
import DashBoardButton from "../../components/Dashboard/DashBoardButton";
import DashBoardCard from "../../components/Dashboard/DashBoardCard";
import TestResultCard from "../../components/Dashboard/TestResultCard";
import { useNavigate } from "react-router-dom";
import { useExam } from "../../hooks/useExam";
import Loader from "../../components/Loader/Loader";
import Alert from "../../components/ui/Alert";
import { type Coupon, type ExamResult } from "../../types";
import { ApiError } from "../../utils/ApiError";
import { publicService } from "../../services/public.service";
import toast from "react-hot-toast";
import CouponCarousel from "../../components/Dashboard/CouponCarousel";

const DashboardPage: FC = () => {
  const { userInfo } = useAuth();
  const { recentExam, recentExams } = useExam();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [couLoading, setCouLoading] = useState(false);

  const [error, setError] = useState("");
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem("sb_pw_banner_dismissed") === "1",
  );

  const handleStartTest = () => {
    navigate("/subject-selection", { replace: true });
  };

  const handleRetake = (t: ExamResult) => {
    if (userInfo?.user && t) {
      navigate(
        `/test-instructions?course=${encodeURIComponent(
          userInfo?.user?.course.title,
        )}&exam=${encodeURIComponent(t.exam)}&subject=${encodeURIComponent(
          t.subject,
        )}&mode=${encodeURIComponent("take_exam")}`,
        { replace: true },
      );
    }
  };

  const onRecentExams = useCallback(async () => {
    setError("");
    setIsLoading(true);
    try {
      await recentExam();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message || "Failed to get recent exam");
      } else {
        setError("Failed to get recent exam");
      }
    } finally {
      setIsLoading(false);
    }
  }, [recentExam]);

  const onFetchCoupons = useCallback(async () => {
    setCouLoading(true);
    try {
      const res = await publicService.getActiveCoupons();
      if (res.success && res.data) {
        console.log(res.data);
        setCoupons(res.data);
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        toast.error(err.message || "Failed to get coupons");
      } else {
        toast.error("Failed to get coupons");
      }
    } finally {
      setCouLoading(false);
    }
  }, []);

  useEffect(() => {
    onRecentExams();
    onFetchCoupons();
  }, [onFetchCoupons, onRecentExams]);

  return (
    <>
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto py-2 sm:py-4 lg:py-8">
          <Header
            title={`Welcome back, ${userInfo?.user?.username}!`}
            subtitle="Track your progress and continue your learning journey"
          />
          {userInfo?.user?.mustChangePassword && !dismissed && (
            <div className="bg-yellow-950/40 border border-yellow-700/50 rounded-xl px-4 py-3 mb-4 flex items-center justify-between">
              <p className="text-sm text-yellow-300">
                🔐 <strong>Welcome to ScoreBoat!</strong> Set a permanent
                password to secure your account.{" "}
                <a
                  href="/settings/security"
                  className="underline hover:text-yellow-100"
                >
                  Set Password →
                </a>
              </p>
              <button
                onClick={() => {
                  setDismissed(true);
                  localStorage.setItem("sb_pw_banner_dismissed", "1");
                }}
                className="text-yellow-500 hover:text-yellow-300 ml-4 text-lg leading-none"
              >
                <X />
              </button>
            </div>
          )}

          {!isLoading && !couLoading && coupons.length > 0 && (
            <CouponCarousel coupons={coupons} />
          )}

          {isLoading || couLoading ? (
            <Loader />
          ) : (
            <div className="space-y-6">
              <DashBoardCard>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  Start New Test
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Begin a new exam or practice test
                </p>
                <DashBoardButton
                  fullWidth
                  icon={Play}
                  onClick={handleStartTest}
                >
                  Start New Test
                </DashBoardButton>
              </DashBoardCard>

              <DashBoardCard>
                {recentExams.length > 0 ? (
                  <>
                    <div className="mb-10">
                      {error && (
                        <Alert
                          type="error"
                          message={error}
                          onClose={() => setError("")}
                        />
                      )}
                    </div>
                    <div className="mb-4">
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                        Recent Results
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Your recent test scores and performance
                      </p>
                    </div>

                    <div className="divide-y divide-gray-200 dark:divide-gray-700">
                      {recentExams.map((test) => (
                        <TestResultCard
                          key={test._id}
                          test={test}
                          handleRetake={handleRetake}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      No Recent Tests
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                      Start your first test to see your results here
                    </p>
                  </div>
                )}
              </DashBoardCard>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DashboardPage;
