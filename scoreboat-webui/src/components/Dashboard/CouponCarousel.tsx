import { useCallback, useRef, useState, type FC } from "react";
import type { Coupon } from "../../types";
import { discountLabel, formatExpiry } from "../../utils/calculationUtils";
import { Check, ChevronLeft, ChevronRight, Copy } from "lucide-react";

interface Props {
  coupons: Coupon[];
}

const CouponCarousel: FC<Props> = ({ coupons }) => {
  const [current, setCurrent] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (idx: number) => {
      setCurrent(Math.max(0, Math.min(idx, coupons.length - 1)));
    },
    [coupons.length],
  );

  const handleCopy = async (id: string, code: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(code);
      } else {
        const ta = document.createElement("textarea");
        ta.value = code;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // silently fail — copy not supported
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
    touchStartX.current = null;
  };

  if (!coupons.length) return null;

  const coupon = coupons[current];
  const { label: expiryLabel, isNear } = formatExpiry(coupon.expiresAt);
  const isCopied = copiedId === coupon._id;
  const showNav = coupons.length > 1;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          Offers for you
        </h2>
        {showNav && (
          <div className="flex gap-1.5">
            <button
              onClick={() => goTo(current - 1)}
              disabled={current === 0}
              className="w-7 h-7 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous coupon"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => goTo(current + 1)}
              disabled={current === coupons.length - 1}
              className="w-7 h-7 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Next coupon"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-4 sm:px-5"
      >
        <div className="absolute top-0 left-0 right-0 h-0.75 rounded-t-xl bg-violet-500" />

        <div className="flex items-start justify-between gap-2 mt-1">
          <div className="flex-1 min-w-0">
            <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 mb-2">
              {coupon.discountType === "PERCENTAGE"
                ? "Percentage off"
                : "Fixed discount"}
            </span>
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {coupon.title}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed line-clamp-2">
              {coupon.description}
            </p>
          </div>
          <span className="text-xl font-bold text-violet-600 dark:text-violet-400 whitespace-nowrap shrink-0">
            {discountLabel(coupon)}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          <span
            className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
              isNear
                ? "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700"
                : "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-300 dark:border-green-700"
            }`}
          >
            {expiryLabel}
          </span>
          {coupon.maxDiscount > 0 && (
            <span className="text-[11px] px-2.5 py-0.5 rounded-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
              Max ₹{coupon.maxDiscount}
            </span>
          )}
          <span className="text-[11px] px-2.5 py-0.5 rounded-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
            {coupon.minPurchase > 0
              ? `Min ₹${coupon.minPurchase}`
              : "No minimum"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 mt-4 flex-wrap">
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5">
            <span className="font-mono text-sm font-semibold tracking-widest text-gray-800 dark:text-gray-100">
              {coupon.code}
            </span>
          </div>
          <button
            onClick={() => handleCopy(coupon._id, coupon.code)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all ${
              isCopied
                ? "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-300 dark:border-green-700"
                : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-violet-50 dark:hover:bg-violet-900/30 hover:text-violet-700 dark:hover:text-violet-300 hover:border-violet-300 dark:hover:border-violet-600"
            }`}
          >
            {isCopied ? (
              <>
                <Check size={12} /> Copied!
              </>
            ) : (
              <>
                <Copy size={12} /> Copy code
              </>
            )}
          </button>
        </div>
      </div>
      {showNav && (
        <div className="flex justify-center gap-1.5 mt-2.5">
          {coupons.length > 1 &&
            coupons.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Go to coupon ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === current
                    ? "w-4 bg-violet-500"
                    : "w-1.5 bg-gray-300 dark:bg-gray-600"
                }`}
              />
            ))}
        </div>
      )}
    </div>
  );
};

export default CouponCarousel;
