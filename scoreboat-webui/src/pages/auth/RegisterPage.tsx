import { useEffect, useState, type FC } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { RegisterData } from "../../types";
import { useAuth } from "../../hooks/useAuth";
import Alert from "../../components/ui/Alert";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Loader from "../../components/Loader/Loader";
import { registerSchema } from "../../utils/validation.schemas";
import { ApiError } from "../../utils/ApiError";
import { Mail, Smartphone } from "lucide-react";
import MobileRegisterForm from "../../components/Auth/MobileRegisterForm";

interface RegisterFormData extends RegisterData {
  confirmPassword: string;
  isAcceptPrivacy: boolean;
}

type RegisterMethod = "email" | "mobile";

const RegisterPage: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const stateEmail = location.state?.email ?? "";
  const {
    register: registerUser,
    isAuthenticated,
    isLoading: authLoading,
    getMe,
  } = useAuth();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [registerMethod, setRegisterMethod] = useState<RegisterMethod>("email");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, touchedFields, dirtyFields, isSubmitted },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
    mode: "all",
    defaultValues: {
      isAcceptPrivacy: true,
    },
  });

  const showFieldError = (fieldName: keyof RegisterFormData) =>
    Boolean(
      (touchedFields[fieldName] || dirtyFields[fieldName] || isSubmitted) &&
      errors[fieldName],
    );

  const onSubmit = async (data: RegisterFormData) => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      await registerUser({
        email: data.email,
        password: data.password,
        username: data.username,
        isAcceptPrivacy: data.isAcceptPrivacy,
      });
      setSuccess(
        "Registration successful! Please check your email to verify your account.",
      );
      await getMe();
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/selection-course", { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (stateEmail) {
      setValue("email", stateEmail);
    }
  }, [setValue, stateEmail]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center -mt-12">
        <Loader />
      </div>
    );
  }

  if (isAuthenticated) return null;

  return (
    <div className="min-h-screen flex items-center justify-center -mt-12 py-8">
      <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Create Account
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Join us today</p>
        </div>

        {/* Registration Method Tabs */}
        <div className="flex gap-2 mb-6 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setRegisterMethod("email");
              setError("");
              setSuccess("");
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
              registerMethod === "email"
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
              setRegisterMethod("mobile");
              setError("");
              setSuccess("");
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
              registerMethod === "mobile"
                ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <Smartphone size={18} />
            <span>Mobile</span>
          </button>
        </div>

        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        {registerMethod === "email" ? (
          <>
            <Input
              label="Name"
              placeholder="Enter your name"
              error={
                showFieldError("username")
                  ? errors.username?.message
                  : undefined
              }
              {...register("username")}
            />

            <Input
              label="Email Address"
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

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              error={
                showFieldError("confirmPassword")
                  ? errors.confirmPassword?.message
                  : undefined
              }
              showPasswordToggle
              {...register("confirmPassword")}
            />

            <div className="mt-4 flex items-start gap-2">
              <input
                type="checkbox"
                {...register("isAcceptPrivacy")}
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

            {errors.isAcceptPrivacy && (
              <p className="text-xs text-red-500 mt-1">
                {errors.isAcceptPrivacy.message}
              </p>
            )}

            <Button
              onClick={handleSubmit(onSubmit)}
              fullWidth
              loading={isLoading}
              className="mt-6"
            >
              Create Account
            </Button>
          </>
        ) : (
          <MobileRegisterForm
            onErrorMsg={(msg: string) => setError(msg)}
            onSuccessMsg={(msg: string) => setSuccess(msg)}
          />
        )}

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-600 dark:text-gray-400">
            Already have an account?{" "}
          </span>
          <Link
            to="/login"
            className="text-blue-600 hover:underline font-medium"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
