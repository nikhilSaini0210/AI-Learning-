import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useState, type InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  showPasswordToggle?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      required,
      className = "",
      type,
      showPasswordToggle,
      // id,
      // name,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);

    const isPasswordField = type === "password" && showPasswordToggle;
    const inputType = isPasswordField
      ? showPassword
        ? "text"
        : "password"
      : type;

    // let finalName = name;
    // if (autoComplete === "email") {
    //   finalName = "username"; // Browser expects "username" for email in signup
    // } else if (autoComplete === "new-password" && type === "password") {
    //   finalName = "new-password";
    // }

    return (
      <div className="mb-4">
        {label && (
          <label
            // htmlFor={id || name}
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors"
          >
            {label}
            {required && (
              <span className="text-red-500 dark:text-red-400 ml-1">*</span>
            )}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            // id={id || name}
            // name={finalName}
            type={inputType}
            className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200
              bg-white dark:bg-gray-700 
              text-gray-900 dark:text-white 
              placeholder-gray-400 dark:placeholder-gray-500
              ${
                error
                  ? "border-red-500 dark:border-red-400 focus:ring-red-500 dark:focus:ring-red-400"
                  : "border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400"
              } ${isPasswordField ? "pr-10" : ""} ${className}`}
            {...props}
          />
          {isPasswordField && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          )}
        </div>
        {error && (
          <p className="text-red-500 dark:text-red-400 text-sm mt-1.5 transition-colors">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1.5 transition-colors">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
