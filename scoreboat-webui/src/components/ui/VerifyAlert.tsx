import { CircleAlert } from "lucide-react";
import { type FC, useState, useRef, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { ApiError } from "../../utils/ApiError";

const VerifyAlert: FC = () => {
  const { resendVerificationEmail, userInfo } = useAuth();
    const user = userInfo?.user;

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const intervalRef = useRef<number | null>(null);

  const startCooldown = (seconds: number) => {
    setCooldown(seconds);

    intervalRef.current = setInterval(
      () =>
        setCooldown((prev) => {
          if (prev <= 1) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            return 0;
          }
          return prev - 1;
        }),
      1000
    );
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleResend = async () => {
    setError("");
    setSuccess("");

    if (!user?.email) {
      setError("Email not found.");
      return;
    }

    setIsLoading(true);
    try {
      await resendVerificationEmail(user.email);
      setSuccess("Verification email sent! Please check your inbox.");
      startCooldown(60);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message || "Failed to resend verification email");
      } else {
        setError("Failed to resend verification email");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      {success && (
        <div className="max-w-4xl mx-auto text-sm md:text-base px-4 py-2 rounded-md bg-green-100 border border-green-300 text-green-900 dark:bg-green-900/40 dark:text-green-100 dark:border-green-700">
          {success}
        </div>
      )}
      {error && (
        <div className="max-w-4xl mx-auto text-sm md:text-base px-4 py-2 rounded-md bg-red-100 border border-red-300 text-red-900 dark:bg-red-900/40 dark:text-red-100 dark:border-red-700">
          {error}
        </div>
      )}
      <div className="max-w-4xl mx-auto rounded-lg shadow-lg border border-yellow-300 bg-yellow-50 dark:bg-yellow-900/40 dark:border-yellow-700 transition-all duration-300 animate-[fadeIn_0.35s_ease-out]">
        <div className="flex flex-wrap md:flex-nowrap items-center gap-3 p-4">
          <div className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-yellow-400 text-yellow-900 dark:bg-yellow-500 dark:text-yellow-900 animate-[pulseGlow_2s_ease-in-out_infinite]">
            <CircleAlert className="w-5 h-5" />
          </div>

          <p className="text-sm md:text-base text-yellow-900 dark:text-yellow-100 leading-relaxed flex-1">
            <span className="font-medium">
              Please verify your email address
            </span>{" "}
            to access all features.{" "}
            <button
              onClick={handleResend}
              disabled={isLoading || cooldown > 0}
              className={`
                font-semibold underline underline-offset-2 hover:no-underline
                text-yellow-800 dark:text-yellow-300 
                hover:text-yellow-900 dark:hover:text-yellow-200 
                transition-colors
                disabled:opacity-60 disabled:cursor-not-allowed
              `}
            >
              {isLoading
                ? "Sending..."
                : cooldown > 0
                ? `Resend in ${cooldown}s`
                : "Resend verification email"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyAlert;
