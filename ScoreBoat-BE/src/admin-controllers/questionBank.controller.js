import questionBankService from "../admin-services/questionBank.service.js";
import AppError from "../utils/AppError.js";

const createQuestion = async (req, res, next) => {
  try {
    const question = await questionBankService.createQuestion(
      req.body,
      req.user.id
    );
    res.status(201).json({
      success: true,
      message: "Question created as draft",
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

const getAllQuestions = async (req, res, next) => {
  try {
    const { examId, subjectId, status, difficulty, year, search, page, limit } =
      req.query;

    const result = await questionBankService.getAllQuestions({
      examId,
      subjectId,
      status,
      difficulty,
      year,
      search,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });

    res.status(200).json({
      success: true,
      message: "Questions fetched",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getQuestionById = async (req, res, next) => {
  try {
    const question = await questionBankService.getQuestionById(req.params.id);
    res.status(200).json({
      success: true,
      message: "Question fetched",
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

const updateQuestion = async (req, res, next) => {
  try {
    const question = await questionBankService.updateQuestion(
      req.params.id,
      req.body
    );
    res.status(200).json({
      success: true,
      message: "Question updated",
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

const deleteQuestion = async (req, res, next) => {
  try {
    await questionBankService.deleteQuestion(req.params.id);
    res.status(200).json({ success: true, message: "Question deleted" });
  } catch (error) {
    next(error);
  }
};

const publishQuestion = async (req, res, next) => {
  try {
    const question = await questionBankService.publishQuestion(req.params.id);
    res.status(200).json({
      success: true,
      message: "Question published",
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

const unpublishQuestion = async (req, res, next) => {
  try {
    const question = await questionBankService.unpublishQuestion(req.params.id);
    res.status(200).json({
      success: true,
      message: "Question moved to draft",
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

const bulkUpload = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError("No file uploaded", 400, "NO_FILE"));
    }

    const result = await questionBankService.bulkUpload(
      req.file.buffer,
      req.file.mimetype,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: `Bulk upload complete: ${result.saved} question(s) saved as draft`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const bulkDelete = async (req, res, next) => {
  try {
    const { ids } = req.body;
    const result = await questionBankService.bulkDelete(ids);
    res.status(200).json({
      success: true,
      message: `${result.deleted} question(s) deleted`,
      data: { deleted: result.deleted },
    });
  } catch (error) {
    next(error);
  }
};

const bulkPublish = async (req, res, next) => {
  try {
    const { ids } = req.body;
    const result = await questionBankService.bulkPublish(ids);
    res.status(200).json({
      success: true,
      message: `${result.published} question(s) published`,
      data: { published: result.published },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createQuestion,
  getAllQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
  bulkDelete,
  bulkPublish,
  publishQuestion,
  unpublishQuestion,
  bulkUpload,
};
