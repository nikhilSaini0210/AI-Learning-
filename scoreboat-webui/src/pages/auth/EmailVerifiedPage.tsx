import { useState, useEffect, type FC } from "react";
import { CircleCheckBig, CircleX, Loader2 } from "lucide-react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ApiError } from "../../utils/ApiError";
import type { Message } from "../../types";

const EmailVerifiedPage: FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const { verifyEmail, getMe } = useAuth();
  const navigate = useNavigate();

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );

  const [countdown, setCountdown] = useState(3);

  const [message, setMessage] = useState<Message>({
    type: "loading",
    text: "Please wait while we verify your email address...",
  });

  useEffect(() => {
    if (!token) {
      window.location.replace("/login");
      return;
    }

    const run = async () => {
      setStatus("loading");

      try {
        await verifyEmail(token);
        await getMe();
        setMessage({
          type: "success",
          text: "Your email has been successfully verified. You can now access your account.",
        });
        setStatus("success");
      } catch (error) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text:
              error.code === "TOKEN_REQUIRED"
                ? error.message
                : "The verification link has expired or is invalid. Please try again.",
          });
        } else {
          setMessage({
            type: "error",
            text: "Unable to verify your email. Please try again later.",
          });
        }

        setStatus("error");
      }
    };

    run();
  }, [getMe, token, verifyEmail]);

  useEffect(() => {
    if (status !== "success") {
      return;
    }

    if (countdown === 0) {
      navigate("/profile", { replace: true });
      return;
    }

    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [status, countdown, navigate]);

  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError = status === "error";

  const headerColor = isSuccess
    ? "bg-green-600 dark:bg-green-700"
    : isError
      ? "bg-red-600 dark:bg-red-700"
      : "bg-blue-600 dark:bg-blue-700";

  const buttonColor = isSuccess
    ? "bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800"
    : isError
      ? "bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
      : "bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800";

  const linkColor = isSuccess
    ? "text-green-600 dark:text-green-400"
    : isError
      ? "text-red-600 dark:text-red-400"
      : "text-blue-600 dark:text-blue-400";

  const title = isLoading
    ? "Verifying..."
    : isSuccess
      ? "Email Verified!"
      : "Verification Failed";

  return (
    <div className="min-h-screen flex items-center justify-center -mt-12 py-8">
      <div className="w-full max-w-lg">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
          <div className={`${headerColor} py-10 px-8 text-center`}>
            <div className="flex justify-center mb-5">
              {isLoading && (
                <Loader2 className="h-16 w-16 animate-spin text-white" />
              )}
              {isSuccess && <CircleCheckBig className="h-16 w-16 text-white" />}
              {isError && <CircleX className="h-16 w-16 text-white" />}
            </div>

            <h1 className="text-white text-3xl font-semibold">{title}</h1>
          </div>

          <div className="py-10 px-8">
            <p className="text-gray-600 dark:text-gray-300 text-center mb-8">
              {message.text}
            </p>

            <Link
              to={isSuccess ? "/profile" : isError ? "/login" : "#"}
              onClick={(e) => isLoading && e.preventDefault()}
              className={`block w-full py-3.5 px-6 ${buttonColor} text-white text-center font-semibold rounded-lg transition-all ${
                isLoading ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              {isLoading
                ? "Verifying..."
                : isSuccess
                  ? "Continue to Profile"
                  : "Back to Login"}
            </Link>

            {isSuccess && (
              <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
                Redirecting in {countdown} seconds… If not,&nbsp;
                <Link
                  to="/dashboard"
                  className={`${linkColor} hover:underline`}
                >
                  click here
                </Link>
                .
              </p>
            )}

            {isError && (
              <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
                Need help?{" "}
                <Link
                  to="/verify-email"
                  className={`${linkColor} hover:underline font-semibold`}
                >
                  Resend verification email
                </Link>
              </p>
            )}
          </div>

          <div className="py-5 px-8 bg-gray-50 dark:bg-gray-900 border-t text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              © 2025 ScoreBoat. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailVerifiedPage;
