import express from "express";
import {
  authLimiter,
  registerLimiter,
  resendLimiter,
} from "../middlewares/rateLimiter.middleware.js";
import {
  emailValidators,
  loginValidators,
  mobileOtpValidators,
  mobileRegisterValidators,
  mobileValidators,
  otpValidators,
  registerValidators,
  resetPasswordValidators,
} from "../middlewares/validate.middleware.js";
import authController from "../controllers/auth.controller.js";
import { runValidation } from "../utils/runValidation.js";

const router = express.Router();

router.post(
  "/register",
  registerLimiter,
  registerValidators,
  runValidation,
  authController.register,
);

router.post(
  "/mobile/register",
  registerLimiter,
  mobileRegisterValidators,
  runValidation,
  authController.registerWithMobile,
);

router.post(
  "/mobile/request-otp",
  authLimiter,
  mobileValidators,
  runValidation,
  authController.requestMobileLoginOtp,
);

router.post(
  "/mobile/verify-otp",
  authLimiter,
  mobileOtpValidators,
  runValidation,
  authController.verifyMobileLoginOtp,
);

router.post(
  "/mobile/resend-otp",
  resendLimiter,
  mobileValidators,
  runValidation,
  authController.resendMobileLoginOtp,
);

router.post(
  "/login",
  authLimiter,
  loginValidators,
  runValidation,
  authController.login,
);

router.post("/google", authLimiter, authController.googleLoginOrSignup);

router.post(
  "/promo/request-magic-link",
  authLimiter,
  authController.requestPromoMagicLink,
);

router.post("/promo/magic-login", authLimiter, authController.promoMagicLogin);

router.post(
  "/campaign/magic-login",
  authLimiter,
  authController.campaignMagicLogin
);

router.post(
  "/login-with-otp",
  authLimiter,
  emailValidators,
  runValidation,
  authController.loginWithOtp,
);

router.post(
  "/login-verify-otp",
  authLimiter,
  otpValidators,
  runValidation,
  authController.loginVerifyOtp,
);

router.post(
  "/login-resend-otp",
  authLimiter,
  emailValidators,
  runValidation,
  authController.loginResendOtp,
);

router.post("/verify-email", authController.verifyEmail);

router.post(
  "/resend-verification",
  resendLimiter,
  runValidation,
  authController.resendVerificationEmail,
);

router.post(
  "/forgot-password-otp",
  authLimiter,
  emailValidators,
  runValidation,
  authController.forgotPasswordOtp,
);

router.post(
  "/verify-otp",
  authLimiter,
  otpValidators,
  runValidation,
  authController.verifyOtp,
);

router.post(
  "/resend-otp",
  authLimiter,
  emailValidators,
  runValidation,
  authController.resendOtp,
);

router.post(
  "/reset-password",
  authLimiter,
  resetPasswordValidators,
  runValidation,
  authController.resetPassword,
);

router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);

export default router;
