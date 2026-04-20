import { PlanType } from '../api';

export type PaymentStatus =
  | 'idle'
  | 'creating'
  | 'processing'
  | 'verifying'
  | 'success'
  | 'failed'
  | 'cancelled';

export type PaymentErrorCode =
  | 'ORDER_CREATE_FAILED'
  | 'PAYMENT_FAILED'
  | 'PAYMENT_CANCELLED'
  | 'VERIFY_FAILED'
  | 'NETWORK_ERROR'
  | 'UNAUTHORIZED'
  | 'UNKNOWN';

export interface PaymentError {
  code: PaymentErrorCode;
  message: string;
  raw?: unknown;
}

export interface UseRazorpayPaymentResult {
  initiate: (planId: PlanType, promoCode?: string) => Promise<void>;
  retry: () => Promise<void>;
  status: PaymentStatus;
  error: PaymentError | null;
  reset: () => void;
}

export const RAZORPAY_CANCEL_CODE = 'PAYMENT_CANCELLED';

export type GoogleSignInState = 'idle' | 'loading' | 'success' | 'error';

export interface UseGoogleSignInResult {
  signIn: () => Promise<{ success: boolean; error: string | null }>;
  signOut: () => Promise<void>;
  revokeAccess: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}
