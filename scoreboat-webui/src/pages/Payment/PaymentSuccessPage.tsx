import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle, Download, Home, Loader2 } from "lucide-react";
import { paymentService } from "../../services/payment.service";
import type { Payment } from "../../types/payment.types";
import Loader from "../../components/Loader/Loader";
import BackButton from "../../components/ui/BackButton";
import { useAuth } from "../../hooks/useAuth";

const PaymentSuccessPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [payment, setPayment] = useState<Payment | null>(null);
  const { getMe } = useAuth();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const paymentId = location.state?.paymentId;

  const goToProfile = useCallback(() => {
    navigate("/profile", { replace: true });
  }, [navigate]);

  const downloadInvoiceReciept = async () => {
    setDownloading(true);
    try {
      await paymentService.downloadInvoiceReciept(paymentId);
    } catch (error) {
      console.error("Failed to fetch payment details:", error);
    } finally {
      setDownloading(false);
    }
  };

  const fetchPaymentDetails = useCallback(async () => {
    try {
      const data = await paymentService.getPaymentStatus(paymentId);
      setPayment(data);
      await getMe();
    } catch (error) {
      console.error("Failed to fetch payment details:", error);
    } finally {
      setLoading(false);
    }
  }, [getMe, paymentId]);

  useEffect(() => {
    if (!paymentId) {
      goToProfile();
      return;
    }

    fetchPaymentDetails();
  }, [fetchPaymentDetails, goToProfile, paymentId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <BackButton onClick={goToProfile} title="Back to Profile" />
      <div className="flex items-center justify-center">
        <div
          className="max-w-2xl w-full 
        bg-white/80 dark:bg-gray-900/80 
        backdrop-blur-xl 
        rounded-2xl shadow-2xl 
        border border-white/30 dark:border-gray-700/50 
        overflow-hidden"
        >
          <div
            className="bg-linear-to-r from-green-500 to-emerald-600 
          px-8 py-12 text-center text-white"
          >
            <CheckCircle className="w-20 h-20 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2">Payment Successful!</h1>
            <p className="text-green-100">
              Your subscription has been activated
            </p>
          </div>

          {payment && (
            <div className="px-8 py-8">
              <div className="space-y-4 mb-8">
                {[
                  ["Plan", `${payment.planType}`],
                  ["Amount Paid", `₹${payment.amount}`],
                  ["Payment ID", payment.razorpayPaymentId],
                  ["Payment Method", payment.paymentMethod || "N/A"],
                  ["Date", new Date(payment.createdAt).toLocaleString()],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between items-center py-3 
                    border-b border-gray-200 dark:border-gray-700"
                  >
                    <span className="text-gray-600 dark:text-gray-400">
                      {label}
                    </span>
                    <span
                      className={`font-semibold ${
                        label === "Payment ID"
                          ? "font-mono text-sm text-gray-700 dark:text-gray-300"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => navigate("/profile", { replace: true })}
                  className="w-full py-4 px-6 
                  bg-linear-to-r from-blue-600 to-purple-600 
                  hover:from-blue-700 hover:to-purple-700 
                  text-white rounded-xl font-semibold 
                  flex items-center justify-center gap-2 
                  transition-all shadow-lg"
                >
                  <Home className="w-5 h-5" />
                  Go to Profile
                </button>

                <button
                  onClick={downloadInvoiceReciept}
                  className="w-full py-4 px-6 
                  border-2 border-gray-300 dark:border-gray-600 
                  hover:border-gray-400 dark:hover:border-gray-500 
                  text-gray-700 dark:text-gray-300 
                  rounded-xl font-semibold 
                  flex items-center justify-center gap-2 
                  transition-colors"
                >
                  {downloading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Downloading...
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5" />
                      Download Receipt
                    </>
                  )}
                </button>
              </div>
              <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
                <p>Need help? Contact our support team</p>
                <a
                  href="mailto:admin@scoreboat.com"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  admin@scoreboat.com
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
