import coursesService from "../admin-services/courses.service.js";

const createCourse = async (req, res, next) => {
  try {
    const { courseId, title, isActive } = req.body;

    const course = await coursesService.createCourse({
      courseId,
      title,
      isActive,
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

const getAllCourses = async (req, res, next) => {
  try {
    const { search, isActive, page = 1, limit = 20 } = req.query;
    const courses = await coursesService.getAllCourses({
      search,
      page: Number(page),
      limit: Number(limit),
      isActive:
        isActive === "true" ? true : isActive === "false" ? false : undefined,
    });

    res.status(200).json({
      success: true,
      message: "Courses fetched successfully",
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

const getAllCoursesFilters = async (req, res, next) => {
  try {
    const filters = await coursesService.getAllCoursesFilters();

    res.status(200).json({
      success: true,
      message: "Course filters fetched successfully",
      data: filters,
    });
  } catch (error) {
    next(error);
  }
};

const getCourseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await coursesService.getCourseById(id);

    res.status(200).json({
      success: true,
      message: "Course fetched successfully",
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await coursesService.updateCourse(id, req.body);

    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;

    await coursesService.deleteCourse(id);

    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createCourse,
  getAllCourses,
  deleteCourse,
  getCourseById,
  updateCourse,
  getAllCoursesFilters,
};
