import examService from "../admin-services/exam.service.js";

const createExam = async (req, res, next) => {
  try {
    const { examId, title, courseId, disabled, isActive } = req.body;

    const exam = await examService.createExam({
      examId,
      title,
      courseId,
      disabled,
      isActive,
    });

    res.status(201).json({
      success: true,
      message: "Exam created successfully",
      data: exam,
    });
  } catch (error) {
    next(error);
  }
};

const getAllExams = async (req, res, next) => {
  try {
    const { search, isActive, page = 1, limit = 20, courseId } = req.query;

    const exams = await examService.getAllExams({
      search,
      page: Number(page),
      limit: Number(limit),
      isActive:
        isActive === "true" ? true : isActive === "false" ? false : undefined,
      courseId,
    });

    res.status(200).json({
      success: true,
      message: "Exams fetched successfully",
      data: exams,
    });
  } catch (error) {
    next(error);
  }
};

const getAllExamsFilters = async (req, res, next) => {
  try {
    const filters = await examService.getAllExamsFilters();

    res.status(200).json({
      success: true,
      message: "Exam filters fetched successfully",
      data: {
        examFilters: filters.exam,
        courseFilters: filters.course,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getExamById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exam = await examService.getExamById(id);
    res.status(200).json({
      success: true,
      message: "Exam fetched successfully",
      data: exam,
    });
  } catch (error) {
    next(error);
  }
};

const updateExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exam = await examService.updateExam(id, req.body);
    res.status(200).json({
      success: true,
      message: "Exam updated successfully",
      data: exam,
    });
  } catch (error) {
    next(error);
  }
};

const deleteExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    await examService.deleteExam(id);
    res.status(200).json({
      success: true,
      message: "Exam deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createExam,
  getAllExams,
  getExamById,
  updateExam,
  deleteExam,
  getAllExamsFilters,
};
