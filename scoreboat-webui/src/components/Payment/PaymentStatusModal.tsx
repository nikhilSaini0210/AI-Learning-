import React from "react";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

interface PaymentStatusModalProps {
  status: "processing" | "success" | "failed" | null;
  message?: string;
  onClose: () => void;
}

const PaymentStatusModal: React.FC<PaymentStatusModalProps> = ({
  status,
  message,
  onClose,
}) => {
  if (!status) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 
      bg-black/40 backdrop-blur-md transition-all"
    >
      <div
        className="w-full max-w-md 
        bg-white/80 dark:bg-gray-900/80 
        backdrop-blur-xl 
        rounded-2xl p-8 shadow-2xl 
        border border-white/30 dark:border-gray-700/50
        transition-colors duration-200"
      >
        <div className="text-center">
          {status === "processing" && (
            <>
              <Loader2 className="w-16 h-16 text-blue-600 dark:text-blue-400 mx-auto mb-4 animate-spin" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Processing Payment
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Please wait while we process your payment...
              </p>
            </>
          )}

          {status === "success" && (
            <>
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Payment Successful!
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {message || "Your payment has been processed successfully."}
              </p>
              <button
                onClick={onClose}
                className="mt-6 px-6 py-3 rounded-xl text-white font-semibold
                  bg-linear-to-r from-green-500 to-emerald-600
                  hover:from-green-600 hover:to-emerald-700
                  transition-all shadow-lg"
              >
                Continue
              </button>
            </>
          )}

          {status === "failed" && (
            <>
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Payment Failed
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {message || "Your payment could not be processed."}
              </p>
              <button
                onClick={onClose}
                className="mt-6 px-6 py-3 rounded-xl text-white font-semibold
                  bg-linear-to-r from-red-500 to-rose-600
                  hover:from-red-600 hover:to-rose-700
                  transition-all shadow-lg"
              >
                Try Again
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentStatusModal;
