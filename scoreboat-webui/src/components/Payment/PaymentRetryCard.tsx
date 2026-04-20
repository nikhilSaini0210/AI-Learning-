import React from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { usePaymentRetry } from "../../hooks/usePaymentRetry";

interface PaymentRetryCardProps {
  failedPaymentId: string;
  userName: string;
  userEmail: string;
  onSuccess: () => void;
}

const PaymentRetryCard: React.FC<PaymentRetryCardProps> = ({
  failedPaymentId,
  userName,
  userEmail,
  onSuccess,
}) => {
  const { retryPayment, retryAttempt, loading, error } = usePaymentRetry({
    failedPaymentId,
    userName,
    userEmail,
    onSuccess,
  });

  const maxAttempts = 3;
  const attemptsRemaining = maxAttempts - retryAttempt;

  return (
    <div
      className="w-full max-w-md 
      bg-yellow-50/80 dark:bg-gray-900/80 
      backdrop-blur-xl 
      border border-yellow-200 dark:border-gray-700 
      rounded-2xl p-6 shadow-xl 
      transition-colors duration-200"
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400 shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-300">
            Payment Failed
          </h3>
          <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
            Your previous payment attempt was unsuccessful. You can retry the
            payment.
          </p>
        </div>
      </div>

      {error && (
        <div
          className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 
          border border-red-200 dark:border-red-700 rounded-lg"
        >
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      {retryAttempt > 0 && attemptsRemaining > 0 && (
        <div
          className="mb-4 p-3 bg-white/70 dark:bg-gray-800/70 
          backdrop-blur-md rounded-lg border border-yellow-200 dark:border-gray-600"
        >
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Retry attempt:{" "}
            <span className="font-semibold">
              {retryAttempt}/{maxAttempts}
            </span>
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            {attemptsRemaining}{" "}
            {attemptsRemaining === 1 ? "attempt" : "attempts"} remaining
          </p>
        </div>
      )}

      {/* Retry Button */}
      <button
        onClick={retryPayment}
        disabled={loading || attemptsRemaining === 0}
        className={`w-full py-3 px-4 rounded-xl font-semibold 
          flex items-center justify-center gap-2 
          transition-all ${
            loading || attemptsRemaining === 0
              ? "bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed"
              : "bg-linear-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white shadow-lg"
          }`}
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin h-5 w-5" />
            Processing...
          </>
        ) : attemptsRemaining === 0 ? (
          "Maximum Attempts Reached"
        ) : (
          <>
            <RefreshCw className="w-4 h-4" />
            Retry Payment
          </>
        )}
      </button>

      {/* Max Attempts Warning */}
      {attemptsRemaining === 0 && (
        <div
          className="mt-4 p-3 bg-red-50 dark:bg-red-900/30 
          border border-red-200 dark:border-red-700 rounded-lg"
        >
          <p className="text-sm text-red-700 dark:text-red-300 font-medium">
            Maximum retry attempts reached
          </p>
          <p className="text-xs text-red-600 dark:text-red-400 mt-1">
            Please contact support or create a new order.
          </p>
        </div>
      )}
    </div>
  );
};

export default PaymentRetryCard;
