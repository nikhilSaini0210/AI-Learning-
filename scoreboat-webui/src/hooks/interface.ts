import type { ValidateCouponResponse } from "../types";

export type CouponStatus =
  | "idle"
  | "validating"
  | "valid"
  | "invalid"
  | "error";

export interface UseCouponResult {
  code: string;
  setCode: (v: string) => void;

  apply: () => Promise<void>;
  reset: () => void;

  status: CouponStatus;
  isLoading: boolean;

  discount: ValidateCouponResponse | null;
  finalPrice: number;
  savings: number;
  couponCode: string | undefined;

  errorMsg: string | null;
}
