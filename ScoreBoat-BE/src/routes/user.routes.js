import express from "express";
import {
  requireAuth,
  requireVerifiedUser,
} from "../middlewares/auth.middleware.js";
import userController from "../controllers/user.controller.js";
import {
  changePasswordValidators,
  courseAndExamValidators,
} from "../middlewares/validate.middleware.js";
import { runValidation } from "../utils/runValidation.js";

const router = express.Router();

router.use(requireAuth);

router.get("/me", userController.me);

router.post(
  "/change-password",
  changePasswordValidators,
  runValidation,
  userController.changePassword,
);

router.post(
  "/add-course-exam",
  // requireVerifiedUser,
  courseAndExamValidators,
  runValidation,
  userController.addCourseAndExam,
);

router.post("/add-email", userController.addUserEmail);

router.post("/verify-email", userController.verifyUserEmail);

router.post("/resend-email-otp", userController.resendUserEmailOtp);

router.post("/add-mobile", userController.addUserMobile);

router.post("/verify-mobile", userController.verifyUserMobile);

router.post("/resend-mobile-otp", userController.resendUserMobileOtp);

export default router;
