import type { Coupon } from "../types";

export const calcPercent = (used = 0, total = 0) =>
  total > 0 ? Math.min((used / total) * 100, 100) : 0;

export const formatDate = (date?: string | null) =>
  date ? new Date(date).toLocaleDateString() : "Unlimited";

export const getNextResetDate = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
};

export const getDaysInMonth = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate();

export const daysLeft = (
  expiryDate?: string | null,
  startDate?: string,
): number => {
  if (!expiryDate) return Infinity;

  const now = Date.now();
  const start = startDate ? new Date(startDate).getTime() : now;

  const baseTime = start > now ? start : now;

  return Math.max(
    Math.ceil(
      (new Date(expiryDate).getTime() - baseTime) / (1000 * 60 * 60 * 24),
    ),
    0,
  );
};

export const formatExpiry = (iso: string) => {
  const d = new Date(iso);
  const diffDays = Math.ceil((d.getTime() - Date.now()) / 86_400_000);
  const label = d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return { label: `Expires ${label}`, isNear: diffDays <= 14 };
};

export const discountLabel = (c: Coupon) =>
  c.discountType === "PERCENTAGE"
    ? `${c.discountValue}% OFF`
    : `₹${c.discountValue} OFF`;
