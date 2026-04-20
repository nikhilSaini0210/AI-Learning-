import userService from "../services/user.service.js";
import AppError from "../utils/AppError.js";
import { ERRORS } from "../utils/errorUtils.js";

const me = async (req, res, next) => {
  try {
    const result = await userService.me({
      userId: req.user.id,
    });

    res.status(200).json({
      message: "User profile fetched successfully.",
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user._id;
    const { newPassword, confirmNewPassword } = req.body;

    const result = await userService.changePassword({
      userId,
      newPassword,
      confirmNewPassword,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const addCourseAndExam = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user._id;
    const { course, exam } = req.body;

    const result = await userService.addCourseAndExam({
      userId,
      course,
      exam,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const addUserEmail = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      throw new AppError(
        ERRORS.EMAIL_REQUIRED.message,
        ERRORS.EMAIL_REQUIRED.status,
        ERRORS.EMAIL_REQUIRED.code,
      );
    }

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      throw new AppError(
        ERRORS.INVALID_EMAIL.message,
        ERRORS.INVALID_EMAIL.status,
        ERRORS.INVALID_EMAIL.code,
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      throw new AppError(
        ERRORS.INVALID_EMAIL.message,
        ERRORS.INVALID_EMAIL.status,
        ERRORS.INVALID_EMAIL.code,
      );
    }

    const normalizedEmail = trimmedEmail.toLowerCase();

    const result = await userService.addUserEmail({
      userId,
      email: normalizedEmail,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const verifyUserEmail = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { otp } = req.body;

    const trimmedOtp = otp.trim();

    if (!trimmedOtp) {
      throw new AppError(
        ERRORS.OTP_REQUIRED.message,
        ERRORS.OTP_REQUIRED.status,
        ERRORS.OTP_REQUIRED.code,
      );
    }

    const result = await userService.verifyUserEmail({
      userId,
      otp: trimmedOtp,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const resendUserEmailOtp = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      throw new AppError(
        ERRORS.EMAIL_REQUIRED.message,
        ERRORS.EMAIL_REQUIRED.status,
        ERRORS.EMAIL_REQUIRED.code,
      );
    }

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      throw new AppError(
        ERRORS.INVALID_EMAIL.message,
        ERRORS.INVALID_EMAIL.status,
        ERRORS.INVALID_EMAIL.code,
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      throw new AppError(
        ERRORS.INVALID_EMAIL.message,
        ERRORS.INVALID_EMAIL.status,
        ERRORS.INVALID_EMAIL.code,
      );
    }

    const normalizedEmail = trimmedEmail.toLowerCase();

    const result = await userService.resendUserEmailOtp({
      userId,
      email: normalizedEmail,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const addUserMobile = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { mobile, mobileCountryCode } = req.body;

    if (!mobile || typeof mobile !== "string") {
      throw new AppError(
        ERRORS.MOBILE_REQUIRED.message,
        ERRORS.MOBILE_REQUIRED.status,
        ERRORS.MOBILE_REQUIRED.code,
      );
    }

    if (!mobileCountryCode || typeof mobileCountryCode !== "string") {
      throw new AppError(
        ERRORS.COUNTRY_CODE_REQUIRED.message,
        ERRORS.COUNTRY_CODE_REQUIRED.status,
        ERRORS.COUNTRY_CODE_REQUIRED.code,
      );
    }

    const result = await userService.addUserMobile({
      userId,
      mobile,
      mobileCountryCode,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const verifyUserMobile = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { otp } = req.body;

    const trimmedOtp = otp.trim();

    if (!trimmedOtp) {
      throw new AppError(
        ERRORS.OTP_REQUIRED.message,
        ERRORS.OTP_REQUIRED.status,
        ERRORS.OTP_REQUIRED.code,
      );
    }

    const result = await userService.verifyUserMobile({
      userId,
      otp: trimmedOtp,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const resendUserMobileOtp = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { mobile, mobileCountryCode } = req.body;

    if (!mobile || typeof mobile !== "string") {
      throw new AppError(
        ERRORS.MOBILE_REQUIRED.message,
        ERRORS.MOBILE_REQUIRED.status,
        ERRORS.MOBILE_REQUIRED.code,
      );
    }

    if (!mobileCountryCode || typeof mobileCountryCode !== "string") {
      throw new AppError(
        ERRORS.COUNTRY_CODE_REQUIRED.message,
        ERRORS.COUNTRY_CODE_REQUIRED.status,
        ERRORS.COUNTRY_CODE_REQUIRED.code,
      );
    }

    const result = await userService.resendUserMobileOtp({
      userId,
      mobile,
      mobileCountryCode,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  me,
  changePassword,
  addCourseAndExam,
  addUserEmail,
  verifyUserEmail,
  resendUserEmailOtp,
  addUserMobile,
  verifyUserMobile,
  resendUserMobileOtp,
};
