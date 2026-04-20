import { useCallback, useEffect, useRef, useState, type FC } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useForm, type SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAuth } from "../../hooks/useAuth";
import { loginSchema, verifyOtpSchema } from "../../utils/validation.schemas";
import type { LoginData, RememberData } from "../../types";
import Alert from "../../components/ui/Alert";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Loader from "../../components/Loader/Loader";
import { config } from "../../config";
import { storageService } from "../../services/storage.service";
import { ApiError } from "../../utils/ApiError";
import { Clock, RefreshCcw, Mail, Smartphone } from "lucide-react";
import { formatTime } from "../../utils/formatedValues";
import { useGoogleAuth } from "../../hooks/useGoogleAuth";
import GoogleIcon from "../../assets/Icons/GoogleIcon";
import MobileLoginForm from "../../components/Auth/MobileLoginForm";

type Step = "pass" | "otp";
type LoginMethod = "email" | "mobile";

type OtpFormValues = { otp: string };

type LoginLocationState = {
  from?: string;
  loginMethod?: string;
  mobileNo?: string;
};

const LoginPage: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    from: fromPlan,
    loginMethod: lm,
    mobileNo,
  } = (location.state as LoginLocationState) || {};
  
  const {
    login,
    isAuthenticated,
    isLoading: authLoading,
    resendVerificationEmail,
    loginWithOtp,
    loginVerifyOtp,
    loginResendOtp,
    getMe,
    googleLogin,
  } = useAuth();
  const [loginMethod, setLoginMethod] = useState<LoginMethod>((lm as LoginMethod) ?? "email");
  const [step, setStep] = useState<Step>("pass");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showResendPrompt, setShowResendPrompt] = useState(false);
  const [resendEmail, setResendEmail] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [lwoLoading, setLwoLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [success, setSuccess] = useState("");
  const initialOtpSeconds = config.expiresTime?.otpResendTime ?? 60;
  const maxResendAttempts = config.expiresTime?.maxAttempt ?? 5;

  const [otpTimer, setOtpTimer] = useState<number>(initialOtpSeconds);
  const [canResend, setCanResend] = useState<boolean>(false);
  const [resendCount, setResendCount] = useState<number>(0);
  const intervalRef = useRef<number | null>(null);

  const handleGoogleLogin = useCallback(
    async (code: string) => {
      setError("");
      setGoogleLoading(true);

      try {
        await googleLogin(code);
        await getMe();
        setSuccess("Successfully logged in with Google!");
      } catch (err: unknown) {
        if (err instanceof ApiError) {
          setError(err.message || "Google login failed");
        } else {
          setError("Google login failed. Please try again.");
        }
      } finally {
        setGoogleLoading(false);
      }
    },
    [getMe, googleLogin],
  );

  const { triggerGoogleLogin } = useGoogleAuth(handleGoogleLogin);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, touchedFields, dirtyFields, isSubmitted },
  } = useForm<LoginData>({
    resolver: yupResolver(loginSchema),
    mode: "all",
    reValidateMode: "onChange",
  });

  const otpForm = useForm<OtpFormValues>({
    resolver: yupResolver(verifyOtpSchema),
    mode: "all",
    reValidateMode: "onChange",
  });

  const showFieldError = (fieldName: keyof LoginData) =>
    Boolean(
      (touchedFields[fieldName] || dirtyFields[fieldName] || isSubmitted) &&
      errors[fieldName],
    );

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

  const onSubmit = async (data: LoginData) => {
    setError("");
    setIsLoading(true);

    if (rememberMe) {
      storageService.saveRememberMeToStorage(data.email, data.password);
    } else {
      storageService.clearRemembermeToStorage();
    }

    try {
      const response = await login(data.email, data.password);
      if (response.success) {
        setSuccess(response.message || "Login successful!");
        await getMe();
      } else {
        setError(response.message || "Login failed");
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        const errorMessage = err.message || "Login failed";
        const errCode = err.code || "EMAIL_NOT_VERIFIED";
        setError(errorMessage);
        if (errCode.includes("EMAIL_NOT_VERIFIED")) {
          setShowResendPrompt(true);
          setResendEmail(data.email);
        }
      } else {
        setError("Login failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithOtpFn = async () => {
    setError("");
    setLwoLoading(true);

    const userEmail = getValues("email");

    if (userEmail === "") {
      setError("Please enter email.");
      return;
    }

    if (rememberMe) {
      storageService.saveRememberMeToStorage(userEmail, "");
    } else {
      storageService.clearRemembermeToStorage();
    }

    try {
      await loginWithOtp(userEmail);
      setResendEmail(userEmail);
      setSuccess("OTP sent to your email");
      setStep("otp");
      setResendCount(0);
      startOtpTimer();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        const errorMessage = err.message || "Login failed";
        setError(errorMessage);
      } else {
        setError("Login failed");
      }
    } finally {
      setLwoLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!resendEmail) return;

    setResendLoading(true);
    setError("");

    try {
      await resendVerificationEmail("resendEmail");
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
      setResendLoading(false);
    }
  };

  const handleVerifyOtp: SubmitHandler<OtpFormValues> = async (data) => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      await loginVerifyOtp(resendEmail, data.otp);
      await getMe();
      setSuccess("OTP verified successfully");
      setStep("pass");
      otpForm.reset({
        otp: "",
      });
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(
          err.message || "The OTP you entered is invalid. Please try again.",
        );
      } else {
        setError("The OTP you entered is invalid. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setSuccess("");

    if (!resendEmail) {
      setError("Email is missing. Please start the flow again.");
      return;
    }

    if (resendCount >= maxResendAttempts) {
      setError(
        `Maximum resend attempts (${maxResendAttempts}) reached. Please try again later.`,
      );
      return;
    }

    setResendLoading(true);
    try {
      await loginResendOtp(resendEmail);
      setSuccess("OTP resent to your email");
      setResendCount((c) => c + 1);
      startOtpTimer();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(
          err.message || "Unable to to resend OTP. Please try again later.",
        );
      } else {
        setError(
          "Unable to to resend OTP. Please try again later.ailed to resend OTP",
        );
      }
    } finally {
      setResendLoading(false);
    }
  };

  useEffect(() => {
    const raw = storageService.getItemFromStorage(
      config.storageKeys.rememberedCredentials,
    );

    let saved: RememberData | null = null;

    if (raw) {
      try {
        saved = JSON.parse(raw) as RememberData;
      } catch {
        saved = null;
      }
    }

    if (
      saved &&
      saved.savedAt &&
      Date.now() - saved.savedAt < config.expiresTime.rememberExpiry
    ) {
      setValue("email", saved.email);
      setValue("password", atob(saved.password));
      setRememberMe(true);
    } else {
      storageService.clearRemembermeToStorage();
      setRememberMe(true);
    }
  }, [setValue]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/subject-selection", {
        replace: true,
        state: {
          from: fromPlan,
        },
      });
    }
  }, [authLoading, isAuthenticated, fromPlan, navigate]);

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
      <div
        className="bg-white dark:bg-gray-800 p-6 sm:p-8 md:p-10 rounded-2xl
          shadow-2xl w-full max-w-md transition-colors duration-200"
      >
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to ScoreBoat
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
            Sign in to your ScoreBoat account
          </p>
        </div>

        {/* Login Method Tabs */}
        <div className="flex gap-2 mb-6 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setLoginMethod("email");
              setError("");
              setSuccess("");
              setStep("pass");
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
              loginMethod === "email"
                ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <Mail size={18} />
            <span>Email</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginMethod("mobile");
              setError("");
              setSuccess("");
              setStep("pass");
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
              loginMethod === "mobile"
                ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <Smartphone size={18} />
            <span>Mobile</span>
          </button>
        </div>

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

        {resendSuccess && (
          <Alert
            type="success"
            message="Verification email sent! Please check your inbox and verify your account before logging in."
            onClose={() => setResendSuccess(false)}
          />
        )}

        {loginMethod === "mobile" && (
          <>
            <MobileLoginForm
              defaultMobile={mobileNo}
              // onSuccess={async () => {
              //   await getMe();
              //   setSuccess("Login successful!");
              // }}
            />

            <div className="mt-6 text-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                Don't have an account?{" "}
              </span>
              <Link
                to="/register"
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
              >
                Sign up
              </Link>
            </div>
          </>
        )}

        {loginMethod === "email" && step === "pass" && (
          <>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                error={
                  showFieldError("email") ? errors.email?.message : undefined
                }
                {...register("email")}
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                error={
                  showFieldError("password")
                    ? errors.password?.message
                    : undefined
                }
                showPasswordToggle
                {...register("password")}
              />
              <div className="flex items-center justify-between mb-6">
                <label
                  className="flex items-center cursor-pointer"
                  htmlFor="remember"
                >
                  <input
                    id="remember"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 dark:text-blue-500 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700 cursor-pointer"
                  />
                  <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                    Remember me
                  </span>
                </label>
                <Link
                  to="/forgot-password"
                  state={{ email: getValues("email") }}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap"
                >
                  Forgot password?
                </Link>
              </div>

              {showResendPrompt && (
                <div className="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-3">
                    Your email is not verified. Please check your inbox or click
                    below to resend the verification email.
                  </p>
                  <Button
                    type="button"
                    onClick={handleResendVerification}
                    variant="outline"
                    loading={resendLoading}
                    fullWidth
                  >
                    Resend Verification Email
                  </Button>
                </div>
              )}

              <Button type="submit" fullWidth loading={isLoading}>
                Sign In
              </Button>
            </form>
            <div className="mt-4">
              <Button
                variant="outline"
                fullWidth
                loading={googleLoading}
                // disabled={!isGoogleLoaded || !isInitialized}
                onClick={triggerGoogleLogin}
              >
                {googleLoading ? (
                  "Signing in with Google…"
                ) : (
                  <>
                    <GoogleIcon width={15} height={15} />
                    Continue with Google
                  </>
                )}
              </Button>
            </div>
          </>
        )}

        {loginMethod === "email" && step === "otp" && (
          <div>
            <Input
              label="OTP Code"
              placeholder="123456"
              maxLength={6}
              error={otpForm.formState.errors.otp?.message}
              helperText={`OTP sent to ${resendEmail}`}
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

        {loginMethod === "email" && step === "otp" && (
          <div className="mt-6 text-center text-sm">
            <button
              onClick={() => {
                setStep("pass");
                setError("");
                setSuccess("");
              }}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
            >
              ← Back to login
            </button>
          </div>
        )}

        {loginMethod === "email" && step === "pass" && (
          <div className="my-4">
            <Button
              variant="outline"
              fullWidth
              loading={lwoLoading}
              onClick={loginWithOtpFn}
            >
              Login with OTP
            </Button>
          </div>
        )}

        {loginMethod === "email" && step === "pass" && (
          <div className="mt-6 text-center text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              Don't have an account?{" "}
            </span>
            <Link
              to="/register"
              state={{ email: getValues("email") }}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
