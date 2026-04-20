import React, { useCallback } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { XCircle, User } from "lucide-react";
import PaymentRetryCard from "../../components/Payment/PaymentRetryCard";
import { useAuth } from "../../hooks/useAuth";
import BackButton from "../../components/ui/BackButton";

const PaymentFailedPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useAuth();
  const user = userInfo?.user;
  const { paymentId } = useParams();

  const failedPaymentId = location.state?.paymentId ?? paymentId ?? null;

  const goToProfile = useCallback(() => {
    navigate("/profile", { replace: true });
  }, [navigate]);

  const handleRetrySuccess = () => {
    navigate("/payment-success", { replace: true });
  };

  return (
    <div className="min-h-screen">
      <BackButton onClick={goToProfile} title="Back to Profile" />
      <div className="flex items-center justify-center">
        <div className="max-w-2xl w-full space-y-6">
          <div className="text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Payment Failed
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Don't worry, you can try again or contact support
            </p>
          </div>
          <div className="flex justify-center">
            {!failedPaymentId ? (
              <PaymentRetryCard
                failedPaymentId={failedPaymentId}
                userName={user?.username ?? ""}
                userEmail={user?.email ?? ""}
                onSuccess={handleRetrySuccess}
              />
            ) : (
              <div
                className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl 
              rounded-xl p-6 shadow-lg border border-white/30 dark:border-gray-700/50 
              text-center"
              >
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  No payment information found
                </p>
                <button
                  onClick={() => navigate("/upgrade", { replace: true })}
                  className="px-6 py-3 
                  bg-linear-to-r from-blue-600 to-purple-600
                  hover:from-blue-700 hover:to-purple-700
                  text-white rounded-lg font-semibold transition-all shadow"
                >
                  Back to Pricing
                </button>
              </div>
            )}
          </div>
          <div
            className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl 
          rounded-xl p-6 shadow-lg border border-white/30 dark:border-gray-700/50"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
              Need Help?
            </h3>

            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
              If you're experiencing issues with payment, our support team is
              here to help.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="mailto:admin@scoreboat.com"
                className="flex-1 py-3 px-4 
                bg-gray-100 dark:bg-gray-800 
                hover:bg-gray-200 dark:hover:bg-gray-700 
                text-gray-700 dark:text-gray-300 
                rounded-lg text-center font-medium transition-colors"
              >
                Email Support
              </a>

              <button
                onClick={() => navigate("/profile", { replace: true })}
                className="flex-1 py-3 px-4 
                bg-blue-100 dark:bg-blue-900/30 
                hover:bg-blue-200 dark:hover:bg-blue-900/50 
                text-blue-700 dark:text-blue-300 
                rounded-lg font-medium transition-colors 
                flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4" />
                Go to Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailedPage;
