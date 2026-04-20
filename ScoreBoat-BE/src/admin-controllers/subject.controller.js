import subjectService from "../admin-services/subject.service.js";

const createSubject = async (req, res, next) => {
  try {
    const { subjectId, title, examId, disabled, isActive, courseId } = req.body;

    const subject = await subjectService.createSubject({
      subjectId,
      title,
      examId,
      disabled,
      isActive,
      courseId,
    });

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: subject,
    });
  } catch (error) {
    next(error);
  }
};

const getAllSubjects = async (req, res, next) => {
  try {
    const {
      search,
      isActive,
      page = 1,
      limit = 20,
      courseId,
      examId,
    } = req.query;

    const subjects = await subjectService.getAllSubjects({
      search,
      page: Number(page),
      limit: Number(limit),
      isActive:
        isActive === "true" ? true : isActive === "false" ? false : undefined,
      courseId,
      examId,
    });

    res.status(200).json({
      success: true,
      message: "Subjects fetched successfully",
      data: subjects,
    });
  } catch (error) {
    next(error);
  }
};

const getSubjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const subject = await subjectService.getSubjectById(id);
    res.status(200).json({
      success: true,
      message: "Subject fetched successfully",
      data: subject,
    });
  } catch (error) {
    next(error);
  }
};

const updateSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const subject = await subjectService.updateSubject(id, req.body);
    res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      data: subject,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    await subjectService.deleteSubject(id);
    res.status(200).json({
      success: true,
      message: "Subject deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createSubject,
  getAllSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
};
