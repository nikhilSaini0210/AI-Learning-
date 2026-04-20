import { useForm, type SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  mobileOtpSchema,
  mobileRegisterSchema,
} from "../../utils/validation.schemas";
import mobileAuthService from "../../services/mobileAuthService";
import { ApiError } from "../../utils/ApiError";
import { useEffect, useRef, useState, type FC } from "react";
import Input from "../../admin/components/ui/Input";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import { formatTime } from "../../utils/formatedValues";
import { Clock, RefreshCcw } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

interface MobileRegisterData {
  username: string;
  mobile: string;
  isAcceptPrivacy: boolean;
}

type OtpData = {
  otp: string;
};

type Step = "mobile" | "otp";

interface Props {
  onSuccessMsg: (msg: string) => void;
  onErrorMsg: (msg: string) => void;
}

const MobileRegisterForm: FC<Props> = ({ onSuccessMsg, onErrorMsg }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [mobileNo, setMobileNo] = useState("");
  const [step, setStep] = useState<Step>("mobile");
  const { getMe } = useAuth();

  const initialOtpSeconds = 60;
  const maxResendAttempts = 5;
  const [otpTimer, setOtpTimer] = useState<number>(initialOtpSeconds);
  const [canResend, setCanResend] = useState<boolean>(false);
  const [resendCount, setResendCount] = useState<number>(0);
  const intervalRef = useRef<number | null>(null);

  const {
    register: registerMobile,
    handleSubmit: handleSubmitMobile,
    formState: {
      errors: mobileErrors,
      touchedFields: mobileTouchedFields,
      dirtyFields: mobileDirtyFields,
      isSubmitted: mobileIsSubmitted,
    },
  } = useForm<MobileRegisterData>({
    resolver: yupResolver(mobileRegisterSchema),
    mode: "all",
    defaultValues: {
      isAcceptPrivacy: true,
    },
  });

  const showMobileFieldError = (fieldName: keyof MobileRegisterData) =>
    Boolean(
      (mobileTouchedFields[fieldName] ||
        mobileDirtyFields[fieldName] ||
        mobileIsSubmitted) &&
      mobileErrors[fieldName],
    );

  const {
    register: registerOtp,
    handleSubmit: handleSubmitOtp,
    formState: { errors: otpErrors },
    reset: resetOtp,
  } = useForm<OtpData>({
    resolver: yupResolver(mobileOtpSchema),
  });

  const onMobileSubmit = async (data: MobileRegisterData) => {
    onErrorMsg("");
    onSuccessMsg("");
    setMobileNo("");
    setIsLoading(true);
    try {
      const result = await mobileAuthService.registerWithMobile({
        mobile: data.mobile,
        username: data.username,
        isAcceptPrivacy: data.isAcceptPrivacy,
        mobileCountryCode: "+91",
      });
      if (result.success) {
        setMobileNo(data.mobile);
        setStep("otp");
        setOtpTimer(initialOtpSeconds);
        setCanResend(false);
        onSuccessMsg(
          result.message ??
            "Registration successfully. Please verfiy your number.",
        );
      }
    } catch (err) {
      onErrorMsg(err instanceof ApiError ? err.message : "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  const onOtpSubmit: SubmitHandler<OtpData> = async (data) => {
    onErrorMsg("");
    onSuccessMsg("");
    setIsLoading(true);

    try {
      const response = await mobileAuthService.verifyLoginOtp({
        mobile: mobileNo,
        mobileCountryCode: "+91",
        otp: data.otp,
      });

      if (response.success) {
        await getMe();
        onSuccessMsg(response.message || "Login successful!");
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        onErrorMsg(err.message || "Invalid OTP");
      } else {
        onErrorMsg("Invalid OTP. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend || resendCount >= maxResendAttempts) {
      onErrorMsg(
        `Maximum resend attempts (${maxResendAttempts}) reached. Please try again later.`,
      );
      return;
    }

    onErrorMsg("");
    onSuccessMsg("");
    setResendLoading(true);

    try {
      const response = await mobileAuthService.resendLoginOtp({
        mobile: mobileNo,
        mobileCountryCode: "+91",
      });

      if (response.success) {
        setResendCount((prev) => prev + 1);
        setOtpTimer(initialOtpSeconds);
        setCanResend(false);
        resetOtp();
        onSuccessMsg(response.message ?? "OTP resent successfully");
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        onErrorMsg(err.message || "Failed to resend OTP");
      } else {
        onErrorMsg("Failed to resend OTP");
      }
    } finally {
      setResendLoading(false);
    }
  };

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

  return (
    <>
      {step === "mobile" ? (
        <>
          <Input
            label="Name"
            placeholder="Enter your name"
            error={
              showMobileFieldError("username")
                ? mobileErrors.username?.message
                : undefined
            }
            {...registerMobile("username")}
          />

          <div className="mt-4">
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
                  error={
                    showMobileFieldError("mobile")
                      ? mobileErrors.mobile?.message
                      : undefined
                  }
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2">
            <input
              type="checkbox"
              {...registerMobile("isAcceptPrivacy")}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
              I agree to the{" "}
              <Link
                to="/terms-and-conditions"
                className="text-blue-600 hover:underline"
                target="_blank"
              >
                Terms & Conditions
              </Link>{" "}
              and{" "}
              <Link
                to="/privacy-policy"
                className="text-blue-600 hover:underline"
                target="_blank"
              >
                Privacy Policy
              </Link>
            </p>
          </div>

          {mobileErrors.isAcceptPrivacy && (
            <p className="text-xs text-red-500 mt-1">
              {mobileErrors.isAcceptPrivacy.message}
            </p>
          )}

          <Button
            onClick={handleSubmitMobile(onMobileSubmit)}
            fullWidth
            loading={isLoading}
            className="mt-6"
          >
            Create Account
          </Button>
        </>
      ) : (
        <form onSubmit={handleSubmitOtp(onOtpSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
              Enter OTP
            </label>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              OTP sent to +91 {mobileNo}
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
          </div>
        </form>
      )}
    </>
  );
};

export default MobileRegisterForm;
