import express from "express";
import multer from "multer";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import { runValidation } from "../utils/runValidation.js";
import {
  createQuestionBankValidators,
  updateQuestionBankValidators,
  paramsValidators,
  bulkDeleteQuestionBankValidators,
  bulkPublishQuestionBankValidators,
} from "../admin-middlewares/admin.validators.js";
import questionBankController from "../admin-controllers/questionBank.controller.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      "text/csv",
      "application/json",
      "text/plain",
      "application/vnd.ms-excel",
    ];
    if (
      allowedMimes.includes(file.mimetype) ||
      file.originalname.endsWith(".csv")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV and JSON files are allowed"), false);
    }
  },
});

router.use(requireAuth, requireAdmin);

// Static routes first — must come before /:id to avoid route conflicts
router.get("/question-bank", questionBankController.getAllQuestions);

router.post(
  "/question-bank",
  createQuestionBankValidators,
  runValidation,
  questionBankController.createQuestion
);

// bulk-upload BEFORE /:id — otherwise Express matches "bulk-upload" as the :id param
router.post(
  "/question-bank/bulk-upload",
  upload.single("file"),
  questionBankController.bulkUpload
);

// bulk-delete BEFORE /:id — otherwise Express matches "bulk" as the :id param
router.delete(
  "/question-bank/bulk",
  bulkDeleteQuestionBankValidators,
  runValidation,
  questionBankController.bulkDelete
);

// bulk-publish BEFORE /:id — otherwise Express matches "bulk-publish" as the :id param
router.put(
  "/question-bank/bulk-publish",
  bulkPublishQuestionBankValidators,
  runValidation,
  questionBankController.bulkPublish
);

// Parametric routes — all require a valid MongoDB ObjectId param
router.get(
  "/question-bank/:id",
  paramsValidators,
  runValidation,
  questionBankController.getQuestionById
);

router.put(
  "/question-bank/:id",
  paramsValidators,
  updateQuestionBankValidators,
  runValidation,
  questionBankController.updateQuestion
);

router.delete(
  "/question-bank/:id",
  paramsValidators,
  runValidation,
  questionBankController.deleteQuestion
);

router.put(
  "/question-bank/:id/publish",
  paramsValidators,
  runValidation,
  questionBankController.publishQuestion
);

router.put(
  "/question-bank/:id/unpublish",
  paramsValidators,
  runValidation,
  questionBankController.unpublishQuestion
);

export default router;
