import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import { runValidation } from "../utils/runValidation.js";
import {
  createExamValidators,
  paramsValidators,
} from "../admin-middlewares/admin.validators.js";
import examController from "../admin-controllers/exam.controller.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/exams", examController.getAllExams);

router.get("/exams/filters", examController.getAllExamsFilters);

router.get(
  "/exams/:id",
  paramsValidators,
  runValidation,
  examController.getExamById
);

router.post(
  "/exams",
  createExamValidators,
  runValidation,
  examController.createExam
);

router.put(
  "/exams/:id",
  paramsValidators,
  runValidation,
  examController.updateExam
);

router.delete(
  "/exams/:id",
  paramsValidators,
  runValidation,
  examController.deleteExam
);

export default router;
