import Subscription from "../models/Subscription.js";
import aiService from "../services/ai.service.js";
import AppError from "../utils/AppError.js";
import { ERRORS } from "../utils/errorUtils.js";

const generateQuestions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const userEmail = req.user.email || req.user.mobile || null;
    const { exam, subject, topic, batchSize = 5, isNewContext } = req.body;

    if (!exam || !subject || !topic) {
      throw new AppError(
        ERRORS.INVALID_REQUEST.message,
        ERRORS.INVALID_REQUEST.status,
        ERRORS.INVALID_REQUEST.code,
      );
    }

    const questions = await aiService.generateQuestions({
      userId,
      userEmail,
      exam,
      subjects: subject,
      topic,
      batchSize,
      isNewContext,
    });

    res.status(200).json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (err) {
    next(err);
  }
};

const generateFlashcards = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const userEmail = req.user.email || req.user.mobile || null;
    const { exam, subject, topic, batchSize = 20, isNewContext } = req.body;

    if (!exam || !subject || !topic) {
      throw new AppError(
        ERRORS.INVALID_REQUEST.message,
        ERRORS.INVALID_REQUEST.status,
        ERRORS.INVALID_REQUEST.code,
      );
    }

    if (batchSize > 20) {
      throw new AppError(
        ERRORS.INVALID_REQUEST.message,
        ERRORS.INVALID_REQUEST.status,
        ERRORS.INVALID_REQUEST.code,
      );
    }

    const flashcards = await aiService.generateFlashcards({
      userId,
      userEmail,
      exam,
      subjects: subject,
      topic,
      batchSize,
      isNewContext,
    });

    if (flashcards.length > 0 && flashcards.length === batchSize) {
      const subscription = await Subscription.findOne({
        userId,
        isActive: true,
      });
      subscription.flashCardsRemainingThisWeek -= flashcards.length;
      subscription.flashCardsUsedThisWeek += flashcards.length;
      await subscription.save();
    }

    res.status(200).json({
      success: true,
      count: flashcards.length,
      data: flashcards,
    });
  } catch (err) {
    next(err);
  }
};

export default { generateQuestions, generateFlashcards };
