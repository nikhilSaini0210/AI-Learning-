import { useState, useEffect, useRef, type FC } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { mobileAuthService } from "../../services/mobileAuthService";
import { useAuth } from "../../hooks/useAuth";
import Alert from "../ui/Alert";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { Clock, RefreshCcw } from "lucide-react";
import { formatTime } from "../../utils/formatedValues";
import { ApiError } from "../../utils/ApiError";
import {
  mobileOtpSchema,
  mobileRequestSchema,
} from "../../utils/validation.schemas";

type MobileRequestData = {
  mobile: string;
};

type OtpData = {
  otp: string;
};

type Step = "mobile" | "otp";

interface MobileLoginFormProps {
  // onSuccess?: () => void;
  defaultMobile?: string;
}

export const MobileLoginForm: FC<MobileLoginFormProps> = ({
  defaultMobile = "",
}) => {
  const { getMe } = useAuth();
  const [step, setStep] = useState<Step>("mobile");
  const [mobile, setMobile] = useState(defaultMobile);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  // OTP timer state
  const initialOtpSeconds = 60;
  const maxResendAttempts = 5;
  const [otpTimer, setOtpTimer] = useState<number>(initialOtpSeconds);
  const [canResend, setCanResend] = useState<boolean>(false);
  const [resendCount, setResendCount] = useState<number>(0);
  const intervalRef = useRef<number | null>(null);

  // Mobile request form
  const {
    register: registerMobile,
    handleSubmit: handleSubmitMobile,
    formState: {
      errors: mobileErrors,
      dirtyFields,
      isSubmitted,
      touchedFields,
    },
  } = useForm<MobileRequestData>({
    resolver: yupResolver(mobileRequestSchema),
    mode: "all",
    defaultValues: {
      mobile: defaultMobile,
    },
  });

  const showFieldError = (fieldName: keyof MobileRequestData) =>
    Boolean(
      (touchedFields[fieldName] || dirtyFields[fieldName] || isSubmitted) &&
      mobileErrors[fieldName],
    );

  // OTP form
  const {
    register: registerOtp,
    handleSubmit: handleSubmitOtp,
    formState: { errors: otpErrors },
    reset: resetOtp,
  } = useForm<OtpData>({
    resolver: yupResolver(mobileOtpSchema),
  });

  // OTP Timer effect
  useEffect(() => {
    if (step === "otp" && otpTimer > 0) {
      intervalRef.current = window.setInterval(() => {
        setOtpTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            if (intervalRef.current) clearInterval(intervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [step, otpTimer]);

  // Request OTP
  const onMobileSubmit: SubmitHandler<MobileRequestData> = async (data) => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const response = await mobileAuthService.requestLoginOtp({
        mobile: data.mobile,
        mobileCountryCode: "+91",
      });

      if (response.success) {
        setMobile(data.mobile);
        setStep("otp");
        setOtpTimer(initialOtpSeconds);
        setCanResend(false);
        setSuccess(response.message || "OTP sent successfully");
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message || "Failed to send OTP");
      } else {
        setError("Failed to send OTP. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Verify OTP
  const onOtpSubmit: SubmitHandler<OtpData> = async (data) => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const response = await mobileAuthService.verifyLoginOtp({
        mobile,
        mobileCountryCode: "+91",
        otp: data.otp,
      });

      if (response.success) {
        await getMe();
        setSuccess(response.message || "Login successful!");
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message || "Invalid OTP");
      } else {
        setError("Invalid OTP. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (!canResend || resendCount >= maxResendAttempts) {
      setError(
        `Maximum resend attempts (${maxResendAttempts}) reached. Please try again later.`,
      );
      return;
    }

    setError("");
    setSuccess("");
    setResendLoading(true);

    try {
      const response = await mobileAuthService.resendLoginOtp({
        mobile,
        mobileCountryCode: "+91",
      });

      if (response.success) {
        setResendCount((prev) => prev + 1);
        setOtpTimer(initialOtpSeconds);
        setCanResend(false);
        resetOtp();
        setSuccess(response.message ?? "OTP resent successfully");
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message || "Failed to resend OTP");
      } else {
        setError("Failed to resend OTP");
      }
    } finally {
      setResendLoading(false);
    }
  };

  // Change mobile number
  const handleChangeMobile = () => {
    setStep("mobile");
    setError("");
    setSuccess("");
    resetOtp();
    setOtpTimer(initialOtpSeconds);
    setCanResend(false);
    setResendCount(0);
  };

  return (
    <div className="w-full">
      {error && (
        <Alert type="error" message={error} onClose={() => setError("")} />
      )}
      {success && (
        <Alert
          type="success"
          message={success}
          onClose={() => setSuccess("")}
        />
      )}

      {step === "mobile" ? (
        <form
          onSubmit={handleSubmitMobile(onMobileSubmit)}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
              Mobile Number
            </label>
            <div className="flex gap-2">
              <div className="w-20">
                <Input
                  type="text"
                  value="+91"
                  disabled
                  className="text-center"
                />
              </div>
              <div className="flex-1">
                <Input
                  {...registerMobile("mobile")}
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  maxLength={10}
                  disabled={isLoading}
                  error={
                    showFieldError("mobile")
                      ? mobileErrors.mobile?.message
                      : undefined
                  }
                />
              </div>
            </div>
          </div>

          <Button
            type="submit"
            fullWidth
            loading={isLoading}
            disabled={isLoading}
          >
            {isLoading ? "Sending OTP..." : "Send OTP"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleSubmitOtp(onOtpSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
              Enter OTP
            </label>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              OTP sent to +91 {mobile}
            </p>
            <Input
              {...registerOtp("otp")}
              type="text"
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              error={otpErrors.otp?.message}
              disabled={isLoading}
              autoFocus
            />
          </div>

          {/* OTP Timer */}
          {otpTimer > 0 && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Clock size={16} />
              <span>Resend OTP in {formatTime(otpTimer)}</span>
            </div>
          )}

          {/* Resend OTP Button */}
          {canResend && resendCount < maxResendAttempts && (
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendLoading}
              className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
            >
              {resendLoading ? (
                <>
                  <RefreshCcw className="animate-spin" size={16} />
                  resending...
                </>
              ) : (
                <>
                  <RefreshCcw size={16} />
                  Resend OTP ({maxResendAttempts - resendCount} attempts
                  remaining)
                </>
              )}
            </button>
          )}

          {resendCount >= maxResendAttempts && (
            <p className="text-sm text-red-500">
              Maximum resend attempts reached. Please try again later.
            </p>
          )}

          <div className="space-y-2">
            <Button
              type="submit"
              fullWidth
              loading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? "Verifying..." : "Verify OTP"}
            </Button>

            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={handleChangeMobile}
              disabled={isLoading}
            >
              Change Mobile Number
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default MobileLoginForm;
