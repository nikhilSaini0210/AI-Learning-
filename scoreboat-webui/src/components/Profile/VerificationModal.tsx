import React, { useEffect, useState, useRef, type FC } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import Input from "../ui/Input";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  emailSchema,
  mobileRequestSchema,
} from "../../utils/validation.schemas";
import Button from "../ui/Button";
import mobileAuthService from "../../services/mobileAuthService";
import { ApiError } from "../../utils/ApiError";
import Alert from "../ui/Alert";
import { useAuth } from "../../hooks/useAuth";

export type VerificationType = "mobile" | "email";

interface VerificationModalProps {
  open: boolean;
  type?: VerificationType;
  onClose?: () => void;
}

const OTP_LENGTH = 6;

interface VerfiryEmail {
  email: string;
}

interface VerfiryMobile {
  mobile: string;
}

const VerificationModal: FC<VerificationModalProps> = ({
  open,
  type = "mobile",
  onClose,
}) => {
  const { getMe, userInfo } = useAuth();
  const [value, setValue] = useState<string>("");
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [step, setStep] = useState<"input" | "otp">("input");
  const [timer, setTimer] = useState<number>(60);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resending, setResending] = useState(false);
  const [isPresent, setIsPresent] = useState(false);

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const label = type === "mobile" ? "Mobile Number" : "Email Address";
  const placeholder =
    type === "mobile" ? "Enter mobile number" : "Enter email address";

  const {
    register: addEmail,
    handleSubmit: handleSubmitEmail,
    reset: resetEmail,
    setValue: setEmailValue,
    formState: { errors: emailErrors },
  } = useForm<VerfiryEmail>({
    resolver: yupResolver(emailSchema),
    mode: "all",
  });

  const {
    register: addMobile,
    handleSubmit: handleSubmitMobile,
    reset: resetMobile,
    setValue: setMobileValue,
    formState: { errors: mobileError },
  } = useForm<VerfiryMobile>({
    resolver: yupResolver(mobileRequestSchema),
    mode: "all",
  });

  useEffect(() => {
    if (step !== "otp" || timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [step, timer]);

  const handleAddEmailAndSendOtp = async (data: VerfiryEmail) => {
    setLoading(true);
    setError("");
    setSuccess("");
    setValue("");
    try {
      const result = isPresent
        ? await mobileAuthService.resendEmailOtp(data.email)
        : await mobileAuthService.addEmail(data.email);
      if (result.success) {
        setSuccess(result.message ?? "Verification code sent to your email.");
        setValue(data.email);
        setStep("otp");
        setTimer(60);
        setTimeout(() => inputsRef.current[0]?.focus(), 150);
        setLoading(false);
        await getMe();
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error.message || "Failed to send OTP");
      } else {
        setError("Failed to send OTP");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddMobileAndSendOtp = async (data: VerfiryMobile) => {
    setLoading(true);
    setError("");
    setSuccess("");
    setValue("");
    try {
      const result = isPresent
        ? await mobileAuthService.resendMobileOtp({
            mobile: data.mobile,
            mobileCountryCode: "+91",
          })
        : await mobileAuthService.addMobile({
            mobile: data.mobile,
            mobileCountryCode: "+91",
          });
      if (result.success) {
        setSuccess(result.message ?? "Verification code sent to your mobile.");
        setValue(data.mobile);
        setStep("otp");
        setTimer(60);
        setTimeout(() => inputsRef.current[0]?.focus(), 150);
        setLoading(false);
        await getMe();
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error.message || "Failed to send OTP");
      } else {
        setError("Failed to send OTP");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    setSuccess("");
    setError("");
    const finalOtp = otp.join("");
    if (finalOtp.length !== OTP_LENGTH) {
      setError("Please enter OTP");
      return;
    }

    setLoading(true);
    try {
      const result = await mobileAuthService.verifyEmail(finalOtp);
      if (result.success) {
        setSuccess(result.message ?? "Email is verified successfully.");
        await getMe();
        setTimeout(() => {
          handleClose();
        }, 1500);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error.message || "Failed to verify OTP");
      } else {
        setError("Failed to verify OTP");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyMobileOtp = async () => {
    setSuccess("");
    setError("");
    const finalOtp = otp.join("");
    if (finalOtp.length !== OTP_LENGTH) {
      setError("Please enter OTP");
      return;
    }

    setLoading(true);
    try {
      const result = await mobileAuthService.verifyMobile(finalOtp);
      if (result.success) {
        setSuccess(result.message ?? "Mobile number is verified successfully.");
        await getMe();
        setTimeout(() => {
          handleClose();
        }, 1500);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error.message || "Failed to verify OTP");
      } else {
        setError("Failed to verify OTP");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setSuccess("");
    setError("");
    setResending(true);
    try {
      const result =
        type === "mobile"
          ? await mobileAuthService.resendMobileOtp({
              mobile: value,
              mobileCountryCode: "+91",
            })
          : await mobileAuthService.resendEmailOtp(value);
      if (result.success) {
        setSuccess(
          result.message ??
            `Verification code sent to your ${type === "mobile" ? "mobile" : "email"}.`,
        );
        setTimer(60);
        setTimeout(() => inputsRef.current[0]?.focus(), 150);
        setResending(false);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error.message || "Failed to resend OTP");
      } else {
        setError("Failed to resend OTP");
      }
    } finally {
      setResending(false);
    }
  };

  const handleClose = () => {
    setStep("input");
    setValue("");
    resetEmail();
    resetMobile();
    setIsPresent(false);
    setMobileValue("mobile", "");
    setEmailValue("email", "");
    setOtp(Array(OTP_LENGTH).fill(""));
    setTimer(60);
    setSuccess("");
    setError("");
    onClose?.();
  };

  const handleOtpChange = (index: number, val: string) => {
    if (!/^[0-9]?$/.test(val)) return;

    const updated = [...otp];
    updated[index] = val;
    setOtp(updated);

    if (val && inputsRef.current[index + 1]) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[index] && inputsRef.current[index - 1]) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;

    const digits = pasted.slice(0, OTP_LENGTH).split("");
    const newOtp = Array(OTP_LENGTH).fill("");

    digits.forEach((d, i) => {
      newOtp[i] = d;
    });

    setOtp(newOtp);

    const lastIndex = digits.length - 1;
    inputsRef.current[lastIndex]?.focus();

    if (digits.length === OTP_LENGTH) {
      setTimeout(
        () =>
          type === "email" ? handleVerifyEmailOtp() : handleVerifyMobileOtp(),
        150,
      );
    }
  };

  useEffect(() => {
    if(!open) return;
    if (type === "email" && userInfo?.user?.email) {
      setEmailValue("email", userInfo.user.email);
      setIsPresent(true);
    } else if (type === "mobile" && userInfo?.user?.mobile) {
      setMobileValue("mobile", userInfo.user.mobile);
      setIsPresent(true);
    }
  }, [open, setEmailValue, setMobileValue, type, userInfo]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 40 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6 relative border border-gray-200 dark:border-gray-700"
          >
            <button
              onClick={handleClose}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            >
              <X size={20} />
            </button>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
                {step === "input" ? `Verify ${label}` : "Enter OTP"}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {step === "input"
                  ? `We'll send a verification code to your ${type}.`
                  : `OTP sent to ${value}`}
              </p>
            </div>

            {error && (
              <Alert
                type="error"
                message={error}
                onClose={() => setError("")}
              />
            )}
            {success && (
              <Alert
                type="success"
                message={success}
                onClose={() => setSuccess("")}
              />
            )}

            {step === "input" && (
              <div className="space-y-4">
                {type === "email" ? (
                  <Input
                    type={"email"}
                    placeholder={placeholder}
                    error={emailErrors.email?.message}
                    {...addEmail("email")}
                  />
                ) : (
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
                        {...addMobile("mobile")}
                        type="tel"
                        placeholder={placeholder}
                        maxLength={10}
                        error={mobileError.mobile?.message}
                      />
                    </div>
                  </div>
                )}

                <Button
                  onClick={
                    type === "email"
                      ? handleSubmitEmail(handleAddEmailAndSendOtp)
                      : handleSubmitMobile(handleAddMobileAndSendOtp)
                  }
                  disabled={loading}
                  variant="primary"
                  className="w-full bg-linear-to-r from-indigo-500 to-purple-600 
                       hover:from-indigo-600 hover:to-purple-700 
                      text-white hover:opacity-90 active:scale-[0.98] transition"
                >
                  {loading ? "Sending..." : "Send OTP"}
                </Button>
              </div>
            )}

            {step === "otp" && (
              <div className="space-y-6" onPaste={handlePaste}>
                <div className="flex justify-between gap-2">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputsRef.current[i] = el;
                      }}
                      value={digit}
                      maxLength={1}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        handleOtpChange(i, e.target.value)
                      }
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      className="w-12 h-14 text-center text-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-xl focus:ring-2 focus:ring-black dark:focus:ring-white outline-none transition"
                    />
                  ))}
                </div>

                <Button
                  onClick={
                    type === "email"
                      ? handleVerifyEmailOtp
                      : handleVerifyMobileOtp
                  }
                  disabled={loading}
                  variant="primary"
                  className="w-full bg-linear-to-r from-indigo-500 to-purple-600 
                       hover:from-indigo-600 hover:to-purple-700 
                      text-white hover:opacity-90 active:scale-[0.98] transition"
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </Button>

                <div className="text-center text-sm">
                  {timer > 0 ? (
                    <span className="text-gray-500 dark:text-gray-400">
                      Resend OTP in <b>{timer}s</b>
                    </span>
                  ) : (
                    <button
                      onClick={handleResend}
                      disabled={resending}
                      className="text-black dark:text-white font-medium hover:underline"
                    >
                      {resending ? "Resending..." : "Resend OTP"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VerificationModal;
