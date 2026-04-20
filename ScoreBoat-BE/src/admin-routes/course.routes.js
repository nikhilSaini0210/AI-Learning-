import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin-middlewares/admin.middleware.js";
import { runValidation } from "../utils/runValidation.js";
import courseController from "../admin-controllers/course.controller.js";
import {
  createCourseValidators,
  paramsValidators,
} from "../admin-middlewares/admin.validators.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/courses", courseController.getAllCourses);

router.get("/courses/filters", courseController.getAllCoursesFilters);

router.get(
  "/courses/:id",
  paramsValidators,
  runValidation,
  courseController.getCourseById
);

router.post(
  "/courses",
  createCourseValidators,
  runValidation,
  courseController.createCourse
);

router.put(
  "/courses/:id",
  paramsValidators,
  runValidation,
  courseController.updateCourse
);

router.delete(
  "/courses/:id",
  paramsValidators,
  runValidation,
  courseController.deleteCourse
);

export default router;
