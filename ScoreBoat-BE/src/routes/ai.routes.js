import express from "express";
import {
  requireAuth,
  requireVerifiedUser,
} from "../middlewares/auth.middleware.js";
import { aiGenerateLimiter } from "../middlewares/rateLimiter.middleware.js";
import aiController from "../controllers/ai.controller.js";

const router = express.Router();

router.use(requireAuth, requireVerifiedUser);

//QUESTIONS
router.post("/questions", aiGenerateLimiter, aiController.generateQuestions);

//FLASHCARDS
router.post("/flashcards", aiGenerateLimiter, aiController.generateFlashcards);

export default router;
