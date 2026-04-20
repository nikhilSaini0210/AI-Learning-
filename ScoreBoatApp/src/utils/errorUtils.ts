import { AxiosError } from 'axios';
import { ApiError } from '../api';

export const isApiError = (err: unknown): err is ApiError => {
  return err instanceof AxiosError && 'userMessage' in err;
};

export const getApiError = (err: unknown): ApiError | null => {
  if (isApiError(err)) return err;
  return null;
};

export const ERRORS = {
  //<========= AUTH =========>

  SOMETHING_WRONG: {
    message: 'Something went wrong. Please try again.',
  },

  LOGIN_FAILED: {
    message: 'Login failed. Please check your email or password and try again.',
  },

  REGISTER_FAILED: {
    message: 'Register failed. Please try again.',
  },

  VERIFY_FAILED: {
    message: 'Verification failed. Please try again.',
  },

  SEND_FAILED: {
    message: 'Failed to send OTP. Please try again.',
  },

  RESEND_FAILED: {
    message: 'Failed to resend OTP. Please try again.',
  },

  RESET_FAILED: {
    message: 'Failed to reset password. Please try again.',
  },

  LOGOUT_FAILED: {
    message: 'Failed to logout. Please try again.',
  },

  SET_PROFILE_FAILED: {
    message: 'Failed to set profile. Please try again.',
  },

  DELETE_FAILED: {
    message: 'Failed to delete item. Please try again.',
  },

  UNAUTHORIZED: {
    message: 'Unauthorized access. Authentication is required.',
    status: 401,
    code: 'UNAUTHORIZED',
  },

  TOKEN_REVOKED: {
    message: 'Token has been revoked or expired',
    status: 401,
    code: 'TOKEN_REVOKED',
  },

  INVALID_TOKEN: {
    message: 'Invalid or expired token',
    status: 401,
    code: 'INVALID_TOKEN',
  },

  TOKEN_REUSE_DETECTED: {
    message: 'Invalid token (possible reuse)',
    status: 401,
    code: 'TOKEN_REUSE_DETECTED',
  },

  REFRESH_TOKEN_OR_SESSION_ID_REQUIRED: {
    message: 'Refresh token or session ID missing.',
    status: 400,
    code: 'REFRESH_TOKEN_OR_SESSION_ID_REQUIRED',
  },

  VERIFICATION_TOKEN_REQUIRED: {
    message: 'Verification token is missing.',
    status: 400,
    code: 'VERIFICATION_TOKEN_REQUIRED',
  },

  USER_NOT_FOUND: {
    message: 'User not found',
    status: 404,
    code: 'USER_NOT_FOUND',
  },

  ACCOUNT_PERMANENTLY_BLOCKED: {
    message:
      'Your account has been permanently blocked. Please contact support.',
    status: 403,
    code: 'ACCOUNT_PERMANENTLY_BLOCKED',
  },

  ACCOUNT_TEMPORARILY_BLOCKED: {
    message: 'Your account is temporarily blocked until',
    status: 403,
    code: 'ACCOUNT_TEMPORARILY_BLOCKED',
  },

  ACCOUNT_NOT_VERIFIED: {
    message: 'Please verify your email or mobile number to continue',
    status: 403,
    code: 'ACCOUNT_NOT_VERIFIED',
  },

  EMAIL_NOT_VERIFIED: {
    message: 'Please verify your email or mobile number to continue',
    status: 403,
    code: 'EMAIL_NOT_VERIFIED',
  },

  INVALID_EMAIL: {
    message: 'Email cannot be empty.',
    status: 400,
    code: 'INVALID_EMAIL',
  },

  EMAIL_VERIFICATION_REQUIRED: {
    message: 'Email not verified. Please verify your email before logging in.',
    status: 401,
    code: 'EMAIL_VERIFICATION_REQUIRED',
  },

  ALREADY_VERIFIED: {
    message: 'Email is already verified.',
    status: 400,
    code: 'ALREADY_VERIFIED',
  },

  EMAIL_SEND_FAILED: {
    message: 'Failed to send verification email.',
    status: 500,
    code: 'EMAIL_SEND_FAILED',
  },

  EMAIL_IN_USE: {
    message: 'Email already in use.',
    status: 400,
    code: 'EMAIL_IN_USE',
  },

  EMAIL_REQUIRED: {
    message: 'Email is required.',
    status: 400,
    code: 'EMAIL_REQUIRED',
  },

  EMAIL_AND_OTP_REQUIRED: {
    message: 'Email and OTP are required.',
    status: 400,
    code: 'EMAIL_AND_OTP_REQUIRED',
  },

  EMAIL_ALREADY_PENDING_VERIFICATION: {
    message: 'Email already added and pending verification.',
    status: 400,
    code: 'EMAIL_ALREADY_PENDING_VERIFICATION',
  },

  EMAIL_NOT_FOUND_IN_PROFILE: {
    message: 'No email added to profile.',
    status: 400,
    code: 'EMAIL_NOT_FOUND_IN_PROFILE',
  },

  EMAIL_AND_NEW_PASSWORD_REQUIRED: {
    message: 'Email and newPassword are required.',
    status: 400,
    code: 'EMAIL_AND_NEW_PASSWORD_REQUIRED',
  },

  MOBILE_COUNTRY_CODE_AND_OTP_REQUIRED: {
    message: 'Mobile number, country code, and OTP are required.',
    status: 400,
    code: 'MOBILE_COUNTRY_CODE_AND_OTP_REQUIRED',
  },

  PROFILE_EMAIL_MISMATCH: {
    message: 'Email does not match your profile.',
    status: 400,
    code: 'PROFILE_EMAIL_MISMATCH',
  },

  MOBILE_REQUIRED: {
    message: 'Mobile number is required.',
    status: 400,
    code: 'MOBILE_REQUIRED',
  },

  INVALID_MOBILE: {
    message: 'Invalid mobile number format.',
    status: 400,
    code: 'INVALID_MOBILE',
  },

  MOBILE_IN_USE: {
    message: 'Mobile number already in use.',
    status: 400,
    code: 'MOBILE_IN_USE',
  },

  COUNTRY_CODE_REQUIRED: {
    message: 'Country code is required.',
    status: 400,
    code: 'COUNTRY_CODE_REQUIRED',
  },

  MOBILE_LOCKED: {
    message: 'Too many failed attempts. Please try again later.',
    status: 429,
    code: 'MOBILE_LOCKED',
  },

  MOBILE_NOT_FOUND: {
    message: 'Mobile number not registered.',
    status: 404,
    code: 'MOBILE_NOT_FOUND',
  },

  MOBILE_ALREADY_PENDING_VERIFICATION: {
    message: 'Mobile already added and pending verification.',
    status: 400,
    code: 'MOBILE_ALREADY_PENDING_VERIFICATION',
  },

  MOBILE_NOT_FOUND_IN_PROFILE: {
    message: 'No mobile number added to profile.',
    status: 400,
    code: 'MOBILE_NOT_FOUND_IN_PROFILE',
  },

  MOBILE_ALREADY_VERIFIED: {
    message: 'Mobile number already verified.',
    status: 400,
    code: 'MOBILE_ALREADY_VERIFIED',
  },

  PROFILE_MOBILE_MISMATCH: {
    message: 'Mobile number does not match your profile.',
    status: 400,
    code: 'PROFILE_MOBILE_MISMATCH',
  },

  OTP_THROTTLE: {
    message: 'Please wait before requesting another OTP.',
    status: 429,
    code: 'OTP_THROTTLE',
  },

  OTP_LIMIT_EXCEEDED: {
    message: 'Too many OTP requests. Please try again later.',
    status: 429,
    code: 'OTP_LIMIT_EXCEEDED',
  },

  OTP_DELIVERY_FAILED: {
    message:
      'Unable to deliver OTP via WhatsApp or SMS. Please try again later.',
    status: 503,
    code: 'OTP_DELIVERY_FAILED',
  },

  OTP_EMAIL_SEND_FAILED: {
    message: 'Failed to send OTP email.',
    status: 500,
    code: 'OTP_EMAIL_SEND_FAILED',
  },

  INVALID_OTP: {
    message: 'Invalid OTP or email',
    status: 401,
    code: 'INVALID_OTP',
  },

  OTP_EXPIRED: {
    message: 'OTP expired or not found. Please request a new OTP.',
    status: 400,
    code: 'OTP_EXPIRED',
  },

  OTP_RESEND_LIMIT_REACHED: {
    message: 'OTP resend limit reached. Please try again later.',
    status: 429,
    code: 'OTP_RESEND_LIMIT_REACHED',
  },

  OTP_VERIFICATION_REQUIRED: {
    message: 'OTP verification required.',
    status: 403,
    code: 'OTP_VERIFICATION_REQUIRED',
  },

  MAX_ATTEMPTS_EXCEEDED: {
    message:
      'Maximum verification attempts exceeded. Please request a new OTP.',
    status: 429,
    code: 'MAX_ATTEMPTS_EXCEEDED',
  },

  OTP_REQUIRED: {
    message: 'OTP is required.',
    status: 400,
    code: 'OTP_REQUIRED',
  },

  TEMP_PASSWORD_EXPIRED: {
    message:
      'Your temporary password has expired. Please contact support for assistance.',
    status: 403,
    code: 'TEMP_PASSWORD_EXPIRED',
  },

  TEMP_PASSWORD_CHANGE_REQUIRED: {
    message: 'You must change your temporary password before proceeding.',
    status: 403,
    code: 'TEMP_PASSWORD_CHANGE_REQUIRED',
  },

  ACCOUNT_LOCKED: {
    message:
      'Account is locked due to multiple failed login attempts. Please try again later.',
    status: 429,
    code: 'ACCOUNT_LOCKED',
  },

  PRIVACY_NOT_ACCEPTED: {
    message: 'You must accept the Privacy Policy and Terms',
    status: 400,
    code: 'PRIVACY_NOT_ACCEPTED',
  },

  INVALID_CREDENTIALS: {
    message: 'Invalid email or password.',
    status: 401,
    code: 'INVALID_CREDENTIALS',
  },

  GOOGLE_ID_TOKEN_MISSING: {
    message: 'No ID token received from Google.',
    status: 400,
    code: 'GOOGLE_ID_TOKEN_MISSING',
  },

  GOOGLE_INVALID_CREDENTIAL: {
    message: 'Invalid Google credential.',
    status: 400,
    code: 'GOOGLE_INVALID_CREDENTIAL',
  },

  GOOGLE_EMAIL_NOT_VERIFIED: {
    message: 'Google email is not verified.',
    status: 400,
    code: 'GOOGLE_EMAIL_NOT_VERIFIED',
  },

  GOOGLE_AUTH_CODE_MISSING: {
    message: 'Google authorization code is required.',
    status: 400,
    code: 'GOOGLE_AUTH_CODE_MISSING',
  },

  //<======== AI ==========>

  AI_TIMEOUT: {
    message: 'AI request timed out after 30 seconds.',
    status: 504,
    code: 'AI_TIMEOUT',
  },

  AI_LIMIT_EXCEEDED: {
    message: 'AI usage limit exceeded',
    status: 429,
    code: 'AI_LIMIT_EXCEEDED',
  },

  INVALID_REQUEST: {
    message: 'Missing required parameters.',
    status: 400,
    code: 'INVALID_REQUEST',
  },

  //<======== BOOKMARK ===========>

  INVALID_BOOKMARK_TYPE: {
    message: 'Invalid bookmark type.',
    status: 400,
    code: 'INVALID_BOOKMARK_TYPE',
  },

  QUESTION_BOOKMARK_INVALID: {
    message: 'Question data is required for question bookmarks',
    status: 400,
    code: 'QUESTION_BOOKMARK_INVALID',
  },

  FLASHCARD_BOOKMARK_INVALID: {
    message: 'Flashcard data is required for flashcard bookmarks',
    status: 400,
    code: 'FLASHCARD_BOOKMARK_INVALID',
  },

  BOOKMARK_ALREADY_EXISTS: {
    message: 'This bookmark already exists.',
    status: 409,
    code: 'BOOKMARK_ALREADY_EXISTS',
  },

  BOOKMARK_NOT_FOUND: {
    message: 'Bookmark not found.',
    status: 404,
    code: 'BOOKMARK_NOT_FOUND',
  },

  //<=========  SUBSCRIPTION =============>

  MODE_REQUIRED: {
    message: 'Mode is required.',
    status: 400,
    code: 'MODE_REQUIRED',
  },

  INVALID_MODE: {
    message: 'Invalid mode.',
    status: 400,
    code: 'INVALID_MODE',
  },

  SUBSCRIPTION_REQUIRED: {
    message: 'No active subscription found.',
    status: 403,
    code: 'SUBSCRIPTION_REQUIRED',
  },

  SUBSCRIPTION_EXPIRED: {
    message: 'Subscription has expired.',
    status: 403,
    code: 'SUBSCRIPTION_EXPIRED',
  },

  EXAM_QUOTA_EXCEEDED: {
    message: 'Total exam quota exhausted.',
    status: 403,
    code: 'EXAM_QUOTA_EXCEEDED',
  },

  MONTHLY_EXAM_LIMIT_EXCEEDED: {
    message: 'Monthly exam limit reached.',
    status: 403,
    code: 'MONTHLY_EXAM_LIMIT_EXCEEDED',
  },

  MOCK_QUOTA_EXCEEDED: {
    message: 'Total exam quota exhausted.',
    status: 403,
    code: 'MOCK_QUOTA_EXCEEDED',
  },

  MONTHLY_MOCK_LIMIT_EXCEEDED: {
    message: 'Monthly exam limit reached.',
    status: 403,
    code: 'MONTHLY_MOCK_LIMIT_EXCEEDED',
  },

  //<=========== PAYMENTS ============>

  INVALID_PLAN_TYPE: {
    message: 'Invalid plan type.',
    status: 400,
    code: 'INVALID_PLAN_TYPE',
  },

  EMAIL_OR_MOBILE_REQUIRED: {
    message: 'Email or mobile number is required.',
    status: 400,
    code: 'EMAIL_OR_MOBILE_REQUIRED',
  },

  RAZORPAY_API_ERROR: {
    message: 'Failed to create Razorpay order.',
    status: 502,
    code: 'RAZORPAY_API_ERROR',
  },

  PAYMENT_NOT_FOUND: {
    message: 'Payment record not found.',
    status: 404,
    code: 'PAYMENT_NOT_FOUND',
  },

  PAYMENT_VERIFICATION_FAILED: {
    message: 'Payment verification failed.',
    status: 400,
    code: 'PAYMENT_VERIFICATION_FAILED',
  },

  PAYMENT_ALREADY_COMPLETED: {
    message: 'Cannot cancel completed payment.',
    status: 400,
    code: 'PAYMENT_ALREADY_COMPLETED',
  },

  INVOICE_NOT_FOUND: {
    message: 'Invoice not found.',
    status: 404,
    code: 'INVOICE_NOT_FOUND',
  },

  PAYMENT_NOT_SUCCESSFUL: {
    message: 'Only successful payments can be refunded.',
    status: 400,
    code: 'PAYMENT_NOT_SUCCESSFUL',
  },

  PAYMENT_ALREADY_REFUNDED: {
    message: 'Payment already refunded.',
    status: 400,
    code: 'PAYMENT_ALREADY_REFUNDED',
  },

  REFUND_AMOUNT_EXCEEDS_PAYMENT: {
    message: 'Refund amount cannot exceed payment amount.',
    status: 400,
    code: 'REFUND_AMOUNT_EXCEEDS_PAYMENT',
  },

  REFUND_NOT_FOUND: {
    message: 'No refund found for this payment.',
    status: 404,
    code: 'REFUND_NOT_FOUND',
  },

  PAYMENT_ALREADY_SUCCESSFUL: {
    message: 'Payment already successful.',
    status: 400,
    code: 'PAYMENT_ALREADY_SUCCESSFUL',
  },

  MAX_RETRY_ATTEMPTS_REACHED: {
    message: 'Maximum retry attempts reached.',
    status: 400,
    code: 'MAX_RETRY_ATTEMPTS_REACHED',
  },

  WEBHOOK_INVALID_SIGNATURE: {
    message: 'Invalid webhook signature.',
    status: 400,
    code: 'WEBHOOK_INVALID_SIGNATURE',
  },

  INVOICE_NOT_AVAILABLE_FOR_UNSUCCESSFUL_PAYMENT: {
    message: 'Invoice only available for successful payments.',
    status: 400,
    code: 'INVOICE_NOT_AVAILABLE_FOR_UNSUCCESSFUL_PAYMENT',
  },

  //<======== EXAMS ==============>

  EXAM_RESULT_NOT_FOUND: {
    message: 'Exam result not found or already submitted.',
    status: 404,
    code: 'EXAM_RESULT_NOT_FOUND',
  },

  EXAM_MAX_QUESTIONS_REACHED: {
    message: 'Exam already has maximum questions.',
    status: 400,
    code: 'EXAM_MAX_QUESTIONS_REACHED',
  },

  RESULT_NOT_FOUND: {
    message: 'Exam result not found.',
    status: 404,
    code: 'RESULT_NOT_FOUND',
  },

  //<====== USER =======>

  PASSWORD_CONFIRMATION_REQUIRED: {
    message: 'Please provide new password and confirmation.',
    status: 400,
    code: 'PASSWORD_CONFIRMATION_REQUIRED',
  },

  PASSWORD_CONFIRMATION_MISMATCH: {
    message: 'New password and confirmation do not match.',
    status: 400,
    code: 'PASSWORD_CONFIRMATION_MISMATCH',
  },

  PASSWORD_TOO_SHORT: {
    message: 'New password must be at least 8 characters long.',
    status: 400,
    code: 'PASSWORD_TOO_SHORT',
  },

  REQUEST_VALIDATION_FAILED: {
    message: 'Request validation failed.',
    status: 400,
    code: 'REQUEST_VALIDATION_FAILED',
  },
} as const;
