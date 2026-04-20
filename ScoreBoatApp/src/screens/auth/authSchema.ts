import * as yup from 'yup';

export const emailLoginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required('Email address is required')
    .email('Please enter a valid email address'),
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters'),
});

export const emailSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required('Email address is required')
    .email('Please enter a valid email address'),
});

export const mobileSchema = yup.object({
  mobile: yup
    .string()
    .trim()
    .required('Mobile number is required')
    .matches(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
});

export const otpSchema = yup.object({
  mobile: yup
    .string()
    .required()
    .matches(/^[6-9]\d{9}$/),
  otp: yup
    .string()
    .required('OTP is required')
    .length(6, 'OTP must be exactly 6 digits')
    .matches(/^\d+$/, 'OTP must contain digits only'),
});

export const forgotPasswordSchema = yup.object().shape({
  email: yup
    .string()
    .email('Invalid email format')
    .required('Email is required'),
});

export const verifyOtpSchema = yup.object().shape({
  otp: yup
    .string()
    .required('OTP is required')
    .length(6, 'OTP must be 6 digits')
    .matches(/^\d+$/, 'OTP must contain only numbers'),
});

export const resetPasswordSchema = yup.object().shape({
  newPassword: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters'),
  confirmPassword: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('newPassword')], 'Passwords must match'),
});

export const emailRegisterSchema = yup.object({
  username: yup
    .string()
    .trim()
    .required('Name is required')
    .min(3, 'Name must be at least 3 characters')
    .max(30, 'Name must be at most 30 characters'),
  email: yup
    .string()
    .trim()
    .required('Email address is required')
    .email('Please enter a valid email address'),
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters'),
  confirmPassword: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords must match'),
  isAcceptPrivacy: yup
    .boolean()
    .required()
    .oneOf([true], 'You must accept Terms & Conditions'),
});

export const mobileRegisterSchema = yup.object().shape({
  username: yup
    .string()
    .required('Name is required')
    .min(3, 'Name must be at least 3 characters')
    .max(30, 'Name must be at most 30 characters'),
  mobile: yup
    .string()
    .required('Mobile number is required')
    .matches(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  isAcceptPrivacy: yup
    .boolean()
    .required()
    .oneOf([true], 'You must accept Terms & Conditions'),
});

export type EmailLoginForm = yup.InferType<typeof emailLoginSchema>;
export type MobileForm = yup.InferType<typeof mobileSchema>;
export type OtpForm = yup.InferType<typeof otpSchema>;

export type EnailRegisterForm = yup.InferType<typeof emailRegisterSchema>;
export type MobileRegisterForm = yup.InferType<typeof mobileRegisterSchema>;

export type EmailForm = yup.InferType<typeof emailSchema>;

export type ResetPasswordForm = yup.InferType<typeof resetPasswordSchema>;