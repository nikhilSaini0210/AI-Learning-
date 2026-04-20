import { body } from "express-validator";
import config from "../config/index.js";

const registerValidators = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 3 })
    .withMessage("Name can be minimum 3 characters long")
    .isLength({ max: 30 })
    .withMessage("Name can be maximum 30 characters long"),
  body("email").isEmail().withMessage("Invalid email format"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
];

const adminRegisterValidators = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 3 })
    .withMessage("Name can be minimum 3 characters long")
    .isLength({ max: 30 })
    .withMessage("Name can be maximum 30 characters long"),
  body("email").isEmail().withMessage("Invalid email format"),
];

const loginValidators = [
  body("email").isEmail().withMessage("Invalid email format"),
  body("password").notEmpty().withMessage("Password is required"),
];

const emailValidators = [
  body("email").isEmail().withMessage("Invalid email format"),
];

const otpValidators = [
  body("email").isEmail().withMessage("Email is required"),
  body("otp").isLength({
    min: config.otp.otpLength,
    max: config.otp.otpLength,
  }),
];

const resetPasswordValidators = [
  body("email").isEmail().withMessage("Email is required"),
  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
];

const changePasswordValidators = [
  body("newPassword")
    .notEmpty()
    .withMessage("Current password is required")
    .isLength({ min: 8 })
    .withMessage("New password must be at least 8 characters long"),
  body("confirmNewPassword")
    .notEmpty()
    .withMessage("Please confirm your new password")
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error("New password and confirmation do not match");
      }
      return true;
    }),
];

const courseAndExamValidators = [
  body("course").isObject().withMessage("Course must be an object"),

  body("course.courseId").notEmpty().withMessage("Course ID is required"),

  body("course.title").notEmpty().withMessage("Course title is required"),

  body("exam").isObject().withMessage("Exam must be an object"),

  body("exam.examId").notEmpty().withMessage("Exam ID is required"),

  body("exam.title").notEmpty().withMessage("Exam title is required"),
];

const mobileRegisterValidators = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 3 })
    .withMessage("Name must be at least 3 characters long")
    .isLength({ max: 30 })
    .withMessage("Name can be maximum 30 characters long"),
  body("mobile")
    .trim()
    .notEmpty()
    .withMessage("Mobile number is required")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Invalid mobile number. Must be 10 digits starting with 6-9"),
  body("mobileCountryCode")
    .optional()
    .trim()
    .matches(/^\+\d{1,4}$/)
    .withMessage("Invalid country code format"),
  body("isAcceptPrivacy")
    .isBoolean()
    .withMessage("Privacy policy acceptance is required")
    .equals("true")
    .withMessage("You must accept the privacy policy"),
];

const mobileValidators = [
  body("mobile")
    .trim()
    .notEmpty()
    .withMessage("Mobile number is required")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Invalid mobile number. Must be 10 digits starting with 6-9"),
  body("mobileCountryCode")
    .optional()
    .trim()
    .matches(/^\+\d{1,4}$/)
    .withMessage("Invalid country code format"),
];

const mobileOtpValidators = [
  body("mobile")
    .trim()
    .notEmpty()
    .withMessage("Mobile number is required")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Invalid mobile number. Must be 10 digits starting with 6-9"),
  body("mobileCountryCode")
    .optional()
    .trim()
    .matches(/^\+\d{1,4}$/)
    .withMessage("Invalid country code format"),
  body("otp")
    .trim()
    .notEmpty()
    .withMessage("OTP is required")
    .isLength({ min: config.otp.otpLength, max: config.otp.otpLength })
    .withMessage(`OTP must be ${config.otp.otpLength} digits`),
];

const mobileVerificationValidators = [
  body("mobile")
    .trim()
    .notEmpty()
    .withMessage("Mobile number is required")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Invalid mobile number. Must be 10 digits starting with 6-9"),
  body("mobileCountryCode")
    .optional()
    .trim()
    .matches(/^\+\d{1,4}$/)
    .withMessage("Invalid country code format"),
];

const mobileVerifyOtpValidators = [
  body("otp")
    .trim()
    .notEmpty()
    .withMessage("OTP is required")
    .isLength({ min: config.otp.otpLength, max: config.otp.otpLength })
    .withMessage(`OTP must be ${config.otp.otpLength} digits`),
];

export {
  registerValidators,
  loginValidators,
  emailValidators,
  otpValidators,
  resetPasswordValidators,
  changePasswordValidators,
  courseAndExamValidators,
  adminRegisterValidators,
  mobileRegisterValidators,
  mobileValidators,
  mobileOtpValidators,
  mobileVerificationValidators,
  mobileVerifyOtpValidators,
};
