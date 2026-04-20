import { useEffect, useRef, useState, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useAuth } from "../../hooks/useAuth";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { forgotPasswordSchema } from "../../utils/validation.schemas";
import Loader from "../../components/Loader/Loader";
import { ApiError } from "../../utils/ApiError";

const EmailVerificationPage: FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    resendVerificationEmail,
    isAuthenticated,
    isLoading: authLoading,
  } = useAuth();

  const initialEmail = searchParams.get("email") ?? "";

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const cooldownRef = useRef<number | null>(null);

  const {
    register,
    setValue,
    trigger,
    getValues,
    formState: { errors, touchedFields, dirtyFields, isSubmitted, isValid },
  } = useForm<{ email: string }>({
    defaultValues: { email: initialEmail },
    resolver: yupResolver(forgotPasswordSchema),
    mode: "all",
    reValidateMode: "onChange",
  });

  const showFieldError = (fieldName: keyof { email: string }) =>
    Boolean(
      (touchedFields[fieldName] || dirtyFields[fieldName] || isSubmitted) &&
        errors[fieldName]
    );

  const startCooldown = (seconds: number) => {
    setCooldown(seconds);
    if (cooldownRef.current) {
      clearInterval(cooldownRef.current);
    }
    cooldownRef.current = window.setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          if (cooldownRef.current) {
            clearInterval(cooldownRef.current);
            cooldownRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResend = async () => {
    setError("");
    setSuccess("");

    const valid = await trigger("email");
    if (!valid) {
      return;
    }

    const formEmail = getValues("email").trim();
    if (!formEmail) {
      setError("Please enter your email address");
      return;
    }

    setIsLoading(true);
    try {
      await resendVerificationEmail(formEmail);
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

  useEffect(() => {
    if (initialEmail) {
      setValue("email", initialEmail, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [initialEmail, setValue]);

  useEffect(() => {
    return () => {
      if (cooldownRef.current) {
        clearInterval(cooldownRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/profile", { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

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
      <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 md:p-10 rounded-2xl shadow-2xl w-full max-w-md transition-colors duration-200">
        <div className="text-center mb-6 sm:mb-8">
          <div className="mx-auto w-14 h-14 sm:w-16 sm:h-16 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center mb-3 sm:mb-4">
            <Mail className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600 dark:text-blue-300" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Verify Your Email
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base mt-2">
            We've sent a verification link to your email address
          </p>
        </div>

        <div aria-live="polite">
          {error && (
            <div className="mb-4">
              <Alert
                type="error"
                message={error}
                onClose={() => setError("")}
              />
            </div>
          )}

          {success && (
            <div className="mb-4">
              <Alert type="success" message={success} />
            </div>
          )}
        </div>

        <div className="mb-6">
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            error={showFieldError("email") ? errors.email?.message : undefined}
            {...register("email")}
          />
        </div>

        <div className="space-y-6">
          <Button
            onClick={handleResend}
            fullWidth
            loading={isLoading}
            disabled={cooldown > 0 || isLoading || !isValid}
          >
            {cooldown > 0
              ? `Resend in ${cooldown}s`
              : "Resend Verification Email"}
          </Button>

          <Button
            onClick={() => navigate("/login", { replace: true })}
            variant="outline"
            fullWidth
          >
            Back to Login
          </Button>
        </div>

        <div className="mt-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/30">
          <p className="text-sm text-gray-700 dark:text-gray-200">
            <strong>Didn't receive the email?</strong>
          </p>
          <ul className="mt-2 text-sm text-gray-600 dark:text-gray-300 space-y-1 max-w-[48ch]">
            <li>• Check your spam or junk folder</li>
            <li>• Make sure the email address is correct</li>
            <li>• Wait a few minutes and try again</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationPage;
