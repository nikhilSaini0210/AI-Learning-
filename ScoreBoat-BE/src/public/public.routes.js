import express from "express";
import publicControllers from "./public.controllers.js";
import etagMiddleware from "../middlewares/etag.middleware.js";

const router = express.Router();

router.get("/courses", etagMiddleware, publicControllers.getActiveCourses);
router.get("/exams", etagMiddleware, publicControllers.getActiveExams);
router.get("/subjects", etagMiddleware, publicControllers.getActiveSubjects);
router.get("/modes", publicControllers.getActiveModes);

router.get("/plans", etagMiddleware, publicControllers.getActivePlans);
router.get("/coupons", etagMiddleware, publicControllers.getActiveCoupons);

export default router;
