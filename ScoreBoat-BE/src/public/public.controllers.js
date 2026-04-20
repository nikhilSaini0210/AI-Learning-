import publicServices from "./public.services.js";

const getActiveCourses = async (req, res, next) => {
  try {
    const search = req.query.search?.trim();

    const courses = await publicServices.getActiveCourses(search);

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

const getActiveExams = async (req, res, next) => {
  try {
    const { search, courseId, limit } = req.query;

    const exams = await publicServices.getActiveExams({
      search: search?.trim(),
      courseId,
      limit,
    });

    res.status(200).json({
      success: true,
      count: exams.length,
      data: exams,
    });
  } catch (err) {
    next(err);
  }
};

const getActiveSubjects = async (req, res, next) => {
  try {
    const { courseId, examId } = req.query;
    const search = req.query.search?.trim();

    const subjects = await publicServices.getActiveSubjects({
      search,
      courseId,
      examId,
    });

    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects,
    });
  } catch (err) {
    next(err);
  }
};

const getActiveModes = async (req, res, next) => {
  try {
    const { modeId } = req.query;
    const search = req.query.search?.trim();

    const modes = await publicServices.getActiveModes({
      search,
      modeId,
    });

    res.status(200).json({
      success: true,
      count: modes.length,
      data: modes,
    });
  } catch (err) {
    next(err);
  }
};

const getActivePlans = async (req, res, next) => {
  try {
    // const search = req.query.search?.trim();
    const plans = await publicServices.getActivePlans();

    res.status(200).json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

const getActiveCoupons = async (req, res, next) => {
  try {
    const coupons = await publicServices.getActiveCoupons();

    res.status(200).json({
      success: true,
      count: coupons.length,
      data: coupons,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getActiveCourses,
  getActiveExams,
  getActiveSubjects,
  getActiveModes,
  getActivePlans,
  getActiveCoupons,
};
