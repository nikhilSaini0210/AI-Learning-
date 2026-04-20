import { useState } from "react";
import { toast } from "react-hot-toast";
import { useRazorpay } from "./useRazorpay";
import { paymentService } from "../services/payment.service";
import type { RazorpayResponse } from "../types/payment.types";
import { ApiError } from "../utils/ApiError";
import { useNavigate } from "react-router-dom";

interface UsePaymentRetryProps {
  failedPaymentId: string;
  userName: string;
  userEmail: string;
  onSuccess: () => void;
}

export const usePaymentRetry = ({
  failedPaymentId,
  userName,
  userEmail,
  onSuccess,
}: UsePaymentRetryProps) => {
  const [retryAttempt, setRetryAttempt] = useState(0);
  const { loadScript, loading, setLoading, error, setError } = useRazorpay();
  const navigate = useNavigate();

  const retryPayment = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!userName && !userEmail) {
        toast.error("Please login to continue");
        navigate("/login", { replace: true });
        return;
      }

      const scriptLoaded = await loadScript();
      if (!scriptLoaded) {
        throw new Error("Failed to load Razorpay SDK");
      }

      // Request retry order
      const retryData = await paymentService.retryPayment(failedPaymentId);
      const {
        orderId,
        amount,
        currency,
        keyId,
        paymentId,
        retryAttempt: attempt,
      } = retryData.data;

      setRetryAttempt(attempt);

      // Razorpay options
      const options = {
        key: keyId,
        amount,
        currency,
        name: "Exam Platform",
        description: `Payment Retry - Attempt ${attempt}`,
        order_id: orderId,
        prefill: {
          name: userName,
          email: userEmail,
          contact: "",
        },
        theme: {
          color: "#3B82F6",
        },
        handler: async (response: RazorpayResponse) => {
          try {
            await paymentService.verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature,
              paymentId,
            );
            toast.success("Payment successful!");
            onSuccess();
          } catch (err) {
            if (err instanceof ApiError) {
              setError(err.message);
              toast.error("Payment verification failed");
            }
          }
        },
        modal: {
          ondismiss: () => {
            toast("Payment cancelled", { icon: "⚠️" });
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || "Retry failed");
        toast.error(err.message || "Failed to retry payment");
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    retryPayment,
    retryAttempt,
    loading,
    error,
  };
};
