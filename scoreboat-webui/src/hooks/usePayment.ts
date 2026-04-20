import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { PlanType, RazorpayResponse } from "../types/payment.types";
import { useRazorpay } from "./useRazorpay";
import { paymentService } from "../services/payment.service";
import { ApiError } from "../utils/ApiError";
// import { config } from "../config";
interface UsePaymentProps {
  planType: PlanType;
  userEmail?: string;
  userName: string;
  userPhone?: string;
  userCountryCode?: string;
}

export const usePayment = ({
  planType,
  userEmail,
  userName,
  userPhone,
  userCountryCode,
}: UsePaymentProps) => {
  const [paymentStatus, setPaymentStatus] = useState<
    "idle" | "processing" | "success" | "failed"
  >("idle");
  const {
    loadScript,
    loading,
    setLoading,
    error,
    setError,
    setSuccess,
    success,
  } = useRazorpay();
  const navigate = useNavigate();

  const phoneWithCountryCode = userPhone
    ? `${userCountryCode || "+91"}${userPhone}`
    : undefined;

  const initiatePayment = async (promoCode?: string) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      setPaymentStatus("processing");

      const hasEmail = Boolean(userEmail);
      const hasMobile = Boolean(userCountryCode && userPhone);

      if (!userName || (!hasEmail && !hasMobile)) {
        setError("Please login to continue");
        setLoading(false);
        setPaymentStatus("failed");
        return;
      }

      // Load Razorpay script
      const scriptLoaded = await loadScript();
      if (!scriptLoaded) {
        setError(
          "Failed to load Razorpay SDK. Please check your internet connection.",
        );
        setLoading(false);
        setPaymentStatus("failed");
        return;
      }

      // Create order
      const orderData = await paymentService.createOrder({
        planType,
        email: userEmail,
        mobile: phoneWithCountryCode,
        promoCode,
      });

      if (orderData.success && orderData.data) {
        const { orderId, amount, currency, keyId, paymentId } = orderData.data;
        // Razorpay options
        const prefillData: any = {
          name: userName,
        };
        if (userEmail) {
          prefillData.email = userEmail;
        }
        if (phoneWithCountryCode) {
          prefillData.contact = phoneWithCountryCode;
        }

        const options = {
          key: keyId,
          amount,
          currency,
          name: "ScoreBoat",
          description: `${planType} Plan Subscription`,
          order_id: orderId,
          prefill: prefillData,
          image: `https://scoreboat-api.onrender.com/assets/images/scoreboat.png`,
          theme: {
            color: "#323842",
          },
          handler: async (response: RazorpayResponse) => {
            await handlePaymentSuccess(response, paymentId);
          },
          modal: {
            ondismiss: async () => {
              await handlePaymentDismiss(paymentId);
            },
          },
        };
        const razorpay = new window.Razorpay(options);
        razorpay.on("payment.failed", async (response: any) => {
          console.log("payment.failed", response);
          await handlePaymentFailure(response, paymentId);
        });
        razorpay.open();
      }
    } catch (err) {
      if (err instanceof ApiError) {
        const errorMessage = err.message || "Failed to initiate payment";
        setError(errorMessage);
        setPaymentStatus("failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (
    response: RazorpayResponse,
    paymentId: string,
  ) => {
    try {
      const verifyResult = await paymentService.verifyPayment(
        response.razorpay_order_id,
        response.razorpay_payment_id,
        response.razorpay_signature,
        paymentId,
      );

      if (verifyResult.success) {
        setPaymentStatus("success");
        setSuccess("Payment successful! Redirecting...");
        setTimeout(() => {
          navigate("/payment-success", {
            state: { paymentId: verifyResult.data.paymentId },
          });
        }, 2000);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          err.message || "Payment verification failed. Please contact support.",
        );
        setPaymentStatus("failed");
      }
    }
  };

  const handlePaymentFailure = async (response: any, paymentId: string) => {
    try {
      await paymentService.handleFailure(paymentId, response.error);
      setPaymentStatus("failed");
      setError(
        response.error.description || "Payment failed. Please try again.",
      );
    } catch (err) {
      setError("Failed to record payment failure. Please contact support.");
      console.error("Failed to record payment failure:", err);
    }
  };

  const handlePaymentDismiss = async (paymentId: string) => {
    try {
      await paymentService.cancelPayment(paymentId);
      setPaymentStatus("idle");
      setError("⚠️ Payment cancelled");
    } catch  {
      setError("Failed to cancel payment. Please contact support.");
    }
  };

  return {
    initiatePayment,
    paymentStatus,
    loading,
    error,
    success,
  };
};
