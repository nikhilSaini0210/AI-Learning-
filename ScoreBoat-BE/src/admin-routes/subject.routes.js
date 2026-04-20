import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import { runValidation } from "../utils/runValidation.js";
import {
  createSubjectValidators,
  paramsValidators,
} from "../admin-middlewares/admin.validators.js";
import subjectController from "../admin-controllers/subject.controller.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/subjects", subjectController.getAllSubjects);

router.get(
  "/subjects/:id",
  paramsValidators,
  runValidation,
  subjectController.getSubjectById
);

router.post(
  "/subjects",
  createSubjectValidators,
  runValidation,
  subjectController.createSubject
);

router.put(
  "/subjects/:id",
  paramsValidators,
  runValidation,
  subjectController.updateSubject
);

router.delete(
  "/subjects/:id",
  paramsValidators,
  runValidation,
  subjectController.deleteSubject
);

export default router;
