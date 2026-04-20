import Subscription from "../models/Subscription.js";
import {
  checkExamEligibility,
  checkFlashcardEligibility,
  checkMockEligibility,
} from "../services/eligibility.service.js";
import examResultService from "../services/examResult.service.js";
import AppError from "../utils/AppError.js";
import { ERRORS } from "../utils/errorUtils.js";

const checkEligibility = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { mode } = req.query;

    if (!mode) {
      throw new AppError(
        ERRORS.MODE_REQUIRED.message,
        ERRORS.MODE_REQUIRED.status,
        ERRORS.MODE_REQUIRED.code,
      );
    }

    const subscription = await Subscription.findOne({
      userId,
      isActive: true,
    });

    if (!subscription) {
      return res.status(200).json({
        success: true,
        data: {
          eligible: false,
          reason: "NO_ACTIVE_SUBSCRIPTION",
        },
      });
    }

    if (subscription.expiryDate && subscription.expiryDate < new Date()) {
      return res.status(200).json({
        success: true,
        data: {
          eligible: false,
          reason: "SUBSCRIPTION_EXPIRED",
        },
      });
    }

    let result;

    switch (mode) {
      case "take_exam":
        result = checkExamEligibility(subscription);
        break;

      case "prep_test":
        result = checkMockEligibility(subscription);
        break;

      case "flashcards":
        result = checkFlashcardEligibility(subscription);
        break;

      default:
        throw new AppError(
          ERRORS.INVALID_MODE.message,
          ERRORS.INVALID_MODE.status,
          ERRORS.INVALID_MODE.code,
        );
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const startExam = async (req, res, next) => {
  try {
    const user = req.user?.id || req.user._id;

    const { exam, subject, topic, totalQuestions, mode } = req.body;

    const examResult = await examResultService.startExam({
      userId: user,
      exam,
      subject,
      topic,
      totalQuestions,
      mode,
    });

    res.status(201).json({
      success: true,
      message: "Exam started successfully",
      data: examResult,
    });
  } catch (error) {
    next(error);
  }
};

const updateAttempt = async (req, res, next) => {
  try {
    const { id: examId } = req.params;
    const user = req.user?._id || req.user?.id;

    const { question, userAnswer, userTimeTaken } = req.body;

    const examResult = await examResultService.updateAttempt({
      examId,
      userId: user,
      question,
      userAnswer,
      userTimeTaken,
    });

    res.status(200).json({
      success: true,
      message: "Exam progress updated successfully",
      data: examResult,
    });
  } catch (error) {
    next(error);
  }
};

const submitExam = async (req, res, next) => {
  try {
    const { id: examId } = req.params;
    const user = req.user?._id || req.user?.id;

    const { question, userAnswer, userTimeTaken } = req.body;

    const examResult = await examResultService.submitExam({
      examId,
      userId: user,
      question,
      userAnswer,
      userTimeTaken,
    });

    res.status(200).json({
      success: true,
      message: "Exam submitted successfully",
      data: examResult,
    });
  } catch (error) {
    next(error);
  }
};

const getRecentExamResults = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;

    const { limit } = req.query;

    const recentResults = await examResultService.getRecentExamResults({
      userId,
      limit,
    });

    res.status(200).json({
      success: true,
      message: "Recent exam results retrieved successfully",
      data: recentResults,
    });
  } catch (error) {
    next(error);
  }
};

const getLeaderboard = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;

    const { exam, subject, topic } = req.query;

    const leaderboard = await examResultService.getLeaderboard({
      userId,
      exam,
      subject,
      topic,
    });

    res.status(200).json({
      success: true,
      message: "Leaderboard retrieved successfully",
      data: leaderboard,
    });
  } catch (error) {
    next(error);
  }
};

const getExamResultById = async (req, res, next) => {
  try {
    const { id: examId } = req.params;
    const userId = req.user?._id || req.user?.id;

    const examResult = await examResultService.getExamResultById({
      examId,
      userId,
    });

    res.status(200).json({
      success: true,
      message: "Exam result retrieved successfully",
      data: examResult,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  startExam,
  updateAttempt,
  submitExam,
  getRecentExamResults,
  getLeaderboard,
  getExamResultById,
  checkEligibility,
};
