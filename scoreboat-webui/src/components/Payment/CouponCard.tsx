import { type FC, useRef } from "react";
import type { UseCouponResult } from "../../hooks/interface";
import { useTheme } from "../../hooks/useTheme";
import { Check } from "lucide-react";

interface Props {
  coupon?: UseCouponResult;
}

const CouponCard: FC<Props> = ({ coupon }) => {
  const { theme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    code,
    setCode,
    apply,
    reset,
    status,
    isLoading,
    discount,
    finalPrice,
    savings,
    errorMsg,
  } = coupon || {
    code: "",
    setCode: () => {},
    apply: () => {},
    reset: () => {},
    status: "idle" as const,
    isLoading: false,
    discount: null,
    finalPrice: 0,
    savings: 0,
    errorMsg: null,
  };

  const isValid = status === "valid";
  const isLocked = isValid;

  const formatINR = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(value);
  };

  const borderColorClass = {
    error: "border-red-500",
    valid: "border-green-500",
    default: "dark:border-gray-700 border-gray-300",
  }[status === "error" ? "error" : status === "valid" ? "valid" : "default"];

  const buttonBgClass =
    code.trim() && !isLoading
      ? "bg-amber-400 dark:bg-amber-500 hover:bg-amber-500 dark:hover:bg-amber-600"
      : "bg-gray-300 dark:bg-gray-700";

  return (
    <div className="mb-5">
      <label className="block text-sm font-semibold mb-2.5 text-gray-600 dark:text-gray-400">
        Have a coupon code?
      </label>

      <div
        className={`flex items-center h-13 border-2 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-900 ${borderColorClass}`}
      >
        <input
          ref={inputRef}
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="ENTER CODE"
          disabled={isLocked || isLoading}
          onKeyPress={(e) => e.key === "Enter" && apply()}
          maxLength={20}
          className="flex-1 px-3.5 py-0 text-sm font-bold tracking-wider uppercase outline-none border-none bg-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-60 disabled:cursor-not-allowed"
        />

        {isValid ? (
          <button
            onClick={reset}
            className="px-4 h-full flex items-center justify-center text-red-500 hover:text-red-600 dark:hover:text-red-400 font-semibold text-sm transition-colors"
            title="Remove coupon"
          >
            Remove
          </button>
        ) : (
          <button
            onClick={apply}
            disabled={isLoading || !code.trim()}
            className={`px-4.5 h-full flex items-center justify-center border-l border-gray-300 dark:border-gray-600 font-bold text-sm text-gray-900 dark:text-gray-100 transition-all disabled:opacity-70 disabled:cursor-not-allowed ${buttonBgClass}`}
            title={code.trim() ? "Apply coupon" : "Enter a coupon code"}
          >
            {isLoading ? "..." : "Apply"}
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="text-xs text-red-500 mt-1 pt-1.5 pl-1">{errorMsg}</div>
      )}

      {isValid && discount && (
        <div className="mt-2.5">
          <div
            className={`rounded-lg border border-green-500 border-opacity-20 p-3.5 ${
              theme === "dark"
                ? "bg-linear-to-br from-gray-800 to-gray-900"
                : "bg-linear-to-br from-gray-50 to-white"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="px-2.5 py-1 rounded-lg bg-green-500 bg-opacity-10">
                <span className="text-sm font-bold tracking-wider text-white">
                  {code.trim().toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-green-500 font-bold text-sm">
                <Check size={16} />
                <span>Applied</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Original price
                </span>
                <span className="text-sm font-semibold text-gray-600 dark:text-gray-400 line-through">
                  {formatINR(finalPrice + savings)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-green-500 font-semibold">
                  Discount (
                  {discount.discountType === "PERCENTAGE"
                    ? `${discount.discountValue}% OFF`
                    : `₹${discount.discountValue} OFF`}
                  )
                </span>
                <span className="text-sm font-semibold text-green-500">
                  -{formatINR(savings)}
                </span>
              </div>

              <div className="h-px bg-linear-to-r from-green-500/30 to-transparent my-1" />

              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  Final price
                </span>
                <span className="text-base font-bold text-amber-500 dark:text-amber-400">
                  {formatINR(finalPrice)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponCard;
