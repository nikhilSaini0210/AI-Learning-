import { useEffect, useRef, useState, type FC } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useForm, type SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAuth } from "../../hooks/useAuth";
import {
  forgotPasswordSchema,
  verifyOtpSchema,
  resetPasswordSchema,
} from "../../utils/validation.schemas";
import Alert from "../../components/ui/Alert";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Loader from "../../components/Loader/Loader";
import { config } from "../../config";
import { formatTime } from "../../utils/formatedValues";
import { Clock, RefreshCcw } from "lucide-react";
import { ApiError } from "../../utils/ApiError";

type Step = "email" | "otp" | "reset";

type EmailFormValues = { email: string };
type OtpFormValues = { otp: string };
type ResetFormValues = { newPassword: string; confirmPassword: string };

const ForgotPasswordPage: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const stateEmail = location.state?.email ?? "";
  const {
    forgotPassword,
    verifyOtp,
    resetPassword,
    resendOtp,
    resendVerificationEmail,
    isAuthenticated,
    isLoading: authLoading,
  } = useAuth();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [showResendPrompt, setShowResendPrompt] = useState(false);
  const [resendEmail, setResendEmail] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendEmailLoading, setResendEmailLoading] = useState(false);

  const initialOtpSeconds = config.expiresTime?.otpResendTime ?? 60;
  const maxResendAttempts = config.expiresTime?.maxAttempt ?? 5;

  const [otpTimer, setOtpTimer] = useState<number>(initialOtpSeconds);
  const [canResend, setCanResend] = useState<boolean>(false);
  const [resendCount, setResendCount] = useState<number>(0);
  const intervalRef = useRef<number | null>(null);

  const emailForm = useForm<EmailFormValues>({
    resolver: yupResolver(forgotPasswordSchema),
    mode: "all",
    reValidateMode: "onChange",
  });

  const otpForm = useForm<OtpFormValues>({
    resolver: yupResolver(verifyOtpSchema),
    mode: "all",
    reValidateMode: "onChange",
  });

  const resetForm = useForm<ResetFormValues>({
    resolver: yupResolver(resetPasswordSchema),
    mode: "all",
    reValidateMode: "onChange",
  });

  const startOtpTimer = (seconds = initialOtpSeconds) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setOtpTimer(seconds);
    setCanResend(false);

    intervalRef.current = window.setInterval(() => {
      setOtpTimer((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOtp: SubmitHandler<EmailFormValues> = async (data) => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      await forgotPassword(data.email);
      setEmail(data.email);
      setSuccess("OTP sent to your email");
      setStep("otp");
      setResendCount(0);
      startOtpTimer();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        const errorMessage =
          err.message || "Unable to send OTP. Please try again.";
        const errCode = err.code || "EMAIL_NOT_VERIFIED";
        setError(errorMessage);
        if (errCode.includes("EMAIL_NOT_VERIFIED")) {
          setShowResendPrompt(true);
          setResendEmail(data.email);
        }
      } else {
        setError("Unable to send OTP. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp: SubmitHandler<OtpFormValues> = async (data) => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      await verifyOtp(email, data.otp);
      setSuccess("OTP verified successfully");
      setStep("reset");
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(
          err.message || "The OTP you entered is invalid. Please try again."
        );
      } else {
        setError("The OTP you entered is invalid. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword: SubmitHandler<ResetFormValues> = async (data) => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      await resetPassword(email, data.newPassword);
      setSuccess("Password reset successful! Redirecting to login...");
      resetForm.reset();
      setTimeout(() => navigate("/login", { replace: true }), 1500);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message || "Unable to reset password. Please try again.");
      } else {
        setError("Unable to reset password. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setSuccess("");

    if (!email) {
      setError("Email is missing. Please start the flow again.");
      return;
    }

    if (resendCount >= maxResendAttempts) {
      setError(
        `Maximum resend attempts (${maxResendAttempts}) reached. Please try again later.`
      );
      return;
    }

    setResendLoading(true);
    try {
      await resendOtp(email);
      setSuccess("OTP resent to your email");
      setResendCount((c) => c + 1);
      startOtpTimer();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(
          err.message || "Unable to to resend OTP. Please try again later."
        );
      } else {
        setError(
          "Unable to to resend OTP. Please try again later.ailed to resend OTP"
        );
      }
    } finally {
      setResendLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!resendEmail) return;

    setResendEmailLoading(true);
    setError("");

    try {
      await resendVerificationEmail(resendEmail);
      setResendSuccess(true);
      setShowResendPrompt(false);
      setError("");
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message || "Failed to resend verification email");
      } else {
        setError("Failed to resend verification email");
      }
    } finally {
      setResendEmailLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/profile", { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (stateEmail) {
      emailForm.setValue("email", stateEmail);
    }
  }, [emailForm, stateEmail]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center -mt-12">
        <Loader />
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center -mt-12 py-8">
      <div className="bg-white dark:bg-gray-800 p-6 sm:p-8  rounded-2xl shadow-xl w-full max-w-md transition-colors duration-200">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Reset Password
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm sm:text-base">
            {step === "email" && "Enter your email to receive OTP"}
            {step === "otp" && "Enter the OTP sent to your email"}
            {step === "reset" && "Create a new password"}
          </p>
        </div>

        {error && (
          <Alert type="error" message={error} onClose={() => setError("")} />
        )}
        {success && <Alert type="success" message={success} />}
        {resendSuccess && (
          <Alert
            type="success"
            message="Verification email sent! Please check your inbox and verify your account before logging in."
            onClose={() => setResendSuccess(false)}
          />
        )}

        {step === "email" && (
          <div>
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              error={emailForm.formState.errors.email?.message}
              {...emailForm.register("email")}
            />
            <Button
              onClick={emailForm.handleSubmit(handleSendOtp)}
              fullWidth
              loading={isLoading}
            >
              Send OTP
            </Button>
          </div>
        )}

        {step === "otp" && (
          <div>
            <Input
              label="OTP Code"
              placeholder="123456"
              maxLength={6}
              error={otpForm.formState.errors.otp?.message}
              helperText={`OTP sent to ${email}`}
              {...otpForm.register("otp")}
            />

            <div className="mb-4">
              {!canResend ? (
                <div className="flex items-center justify-center px-3 py-3 border-2 border-gray-900 dark:border-white hover:bg-gray-100 dark:hover:bg-gray-800 focus:ring-4 focus:ring-gray-300 dark:focus:ring-gray-700 rounded-lg">
                  <Clock className="w-4 h-4 text-gray-900 dark:text-white mr-2" />
                  <span className="text-sm text-gray-900 dark:text-white font-medium">
                    Resend OTP in{" "}
                    <span className="font-bold">{formatTime(otpTimer)}</span>
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  {resendCount < maxResendAttempts ? (
                    <>
                      <Button
                        onClick={handleResendOtp}
                        variant="outline"
                        fullWidth
                        loading={resendLoading}
                        disabled={resendLoading || isLoading}
                      >
                        <RefreshCcw className="w-4 h-4 mr-2" />
                        Resend OTP
                      </Button>
                      <p className="text-xs text-center text-gray-600 dark:text-gray-400 xs:text-base">
                        Resend attempts: {resendCount}/{maxResendAttempts}
                      </p>
                    </>
                  ) : (
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p className="text-sm sm:text-base text-red-800 text-center">
                        Maximum resend attempts reached. Please try again later
                        or request a new OTP.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Button
              onClick={otpForm.handleSubmit(handleVerifyOtp)}
              fullWidth
              loading={isLoading}
              disabled={isLoading || resendLoading}
            >
              Verify OTP
            </Button>
          </div>
        )}

        {step === "reset" && (
          <div>
            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              error={resetForm.formState.errors.newPassword?.message}
              helperText="Password should contain a minimum of 8 characters."
              showPasswordToggle
              {...resetForm.register("newPassword")}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              error={resetForm.formState.errors.confirmPassword?.message}
              showPasswordToggle
              {...resetForm.register("confirmPassword")}
            />
            <Button
              onClick={resetForm.handleSubmit(handleResetPassword)}
              fullWidth
              loading={isLoading}
            >
              Reset Password
            </Button>
          </div>
        )}

        {showResendPrompt && (
          <div className="mb-4 mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-3">
              Your email is not verified. Please check your inbox or click below
              to resend the verification email.
            </p>
            <Button
              type="button"
              onClick={handleResendVerification}
              variant="outline"
              loading={resendEmailLoading}
              fullWidth
            >
              Resend Verification Email
            </Button>
          </div>
        )}

        <div className="mt-6 text-center text-sm">
          <Link
            to="/login"
            className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
          >
            ← Back to login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
