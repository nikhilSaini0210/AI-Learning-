import express from "express";
import {
  requireAuth,
  requireVerifiedUser,
} from "../middlewares/auth.middleware.js";
import {
  getExamResultValidators,
  getLeaderboardValidators,
  getRecentExamResultsValidators,
  startExamValidators,
  submitExamValidators,
  updateAttemptValidators,
} from "../middlewares/examResult.validators.js";
import examResultController from "../controllers/examResult.controller.js";
import { runValidation } from "../utils/runValidation.js";
import requirePromoQuota from "../middlewares/promoQuota.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.post(
  "/start",
  startExamValidators,
  runValidation,
  requireVerifiedUser,
  requirePromoQuota,
  examResultController.startExam,
);

router.get(
  "/check-eligibility",
  requireVerifiedUser,
  examResultController.checkEligibility,
);

router.put(
  "/:id/attempt",
  updateAttemptValidators,
  runValidation,
  requireVerifiedUser,
  examResultController.updateAttempt,
);

router.put(
  "/:id/submit",
  submitExamValidators,
  runValidation,
  requireVerifiedUser,
  examResultController.submitExam,
);

//GET /api/exam-results/recent?limit=10
router.get(
  "/recent",
  getRecentExamResultsValidators,
  runValidation,
  requireVerifiedUser,
  examResultController.getRecentExamResults,
);

router.get(
  "/leaderboard",
  getLeaderboardValidators,
  runValidation,
  examResultController.getLeaderboard,
);

router.get(
  "/:id",
  getExamResultValidators,
  runValidation,
  requireVerifiedUser,
  examResultController.getExamResultById,
);

export default router;
