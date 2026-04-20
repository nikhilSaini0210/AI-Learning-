import { Eye, EyeOff, X, type LucideIcon } from "lucide-react";
import {
  useState,
  type FC,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

interface BaseProps {
  label?: string;
  error?: string;
  icon?: LucideIcon;
  className?: string;
  onClear?: () => void;
}

interface TextInputProps
  extends BaseProps, InputHTMLAttributes<HTMLInputElement> {
  isTextArea?: false;
  showPasswordToggle?: boolean;
}

interface TextAreaProps
  extends BaseProps, TextareaHTMLAttributes<HTMLTextAreaElement> {
  isTextArea: true;
  rows?: number;
}

export type InputProps = TextInputProps | TextAreaProps;

const Input: FC<InputProps> = ({
  label,
  error,
  icon: Icon,
  className = "",
  isTextArea,
  onClear,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const originalType = (props as InputHTMLAttributes<HTMLInputElement>).type;

  const showPasswordToggle =
    !isTextArea && (props as TextInputProps).showPasswordToggle;
  const isPasswordField =
    !isTextArea && originalType === "password" && showPasswordToggle;
  const inputType = isPasswordField
    ? showPassword
      ? "text"
      : "password"
    : originalType;

  const baseClasses = `
    w-full rounded-lg border
    border-gray-300 dark:border-gray-600
    bg-white dark:bg-gray-800
    px-4 py-2.5
    text-gray-900 dark:text-gray-100
    placeholder:text-gray-400 dark:placeholder:text-gray-500
    focus:border-blue-500 dark:focus:border-blue-400
    focus:ring-2 focus:ring-blue-500/20
    transition-all duration-200 outline-none
    ${isPasswordField ? "pr-10" : ""} 
    ${!isTextArea && Icon ? "pl-11" : ""}
    ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : ""}
    ${className}
  `;

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}

      <div className="relative">
        {Icon && !isTextArea && (
          <Icon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        )}

        {isTextArea ? (
          <textarea
            className={baseClasses}
            {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            {...(props as InputHTMLAttributes<HTMLInputElement>)}
            type={inputType}
            className={baseClasses}
          />
        )}

        {showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 
               text-gray-400 hover:text-gray-600
               dark:text-gray-500 dark:hover:text-gray-400
               transition"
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

        {props.value && onClear && !showPasswordToggle && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 
               text-red-500 hover:text-red-600
               dark:text-red-400 dark:hover:text-red-300
               transition"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400 animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
