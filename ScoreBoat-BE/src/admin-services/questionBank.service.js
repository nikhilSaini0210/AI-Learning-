import { parse } from "csv-parse/sync";
import QuestionBank from "../models/QuestionBank.js";
import Exam from "../models/Exam.js";
import Subject from "../models/Subject.js";
import AppError from "../utils/AppError.js";
import topicIndexService from "../services/topicIndex.service.js";

// ── Helpers ──────────────────────────────────────────────────────────────────

const parseKeywords = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map((k) => k.trim()).filter(Boolean);
  return String(raw)
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
};

const validateRefs = async (examId, subjectId) => {
  const [exam, subject] = await Promise.all([
    Exam.findOne({ examId }),
    Subject.findOne({ subjectId, examId }),
  ]);
  if (!exam) throw new AppError("Exam not found", 404, "EXAM_NOT_FOUND");
  if (!subject)
    throw new AppError(
      "Subject not found for this exam",
      404,
      "SUBJECT_NOT_FOUND"
    );
  return { exam, subject };
};

// ── CRUD ─────────────────────────────────────────────────────────────────────

const createQuestion = async (data, adminUserId) => {
  const { exam, subject } = await validateRefs(data.examId, data.subjectId);

  const question = await QuestionBank.create({
    examId: data.examId,
    courseId: exam.courseId,
    subjectId: data.subjectId,
    subject: subject.title,
    topic: data.topic,
    question: data.question,
    options: data.options,
    answer: Number(data.answer),
    explanation: data.explanation || "",
    difficulty: data.difficulty,
    keywords: parseKeywords(data.keywords),
    year: data.year || null,
    source: data.source || "",
    status: "draft",
    uploadedBy: adminUserId,
  });

  return question;
};

const getAllQuestions = async (filters = {}) => {
  const {
    examId,
    subjectId,
    status,
    difficulty,
    year,
    search,
    page = 1,
    limit = 20,
  } = filters;

  const query = {};

  if (examId) query.examId = examId;
  if (subjectId) query.subjectId = subjectId;
  if (status) query.status = status;
  if (difficulty) query.difficulty = difficulty;
  if (year) query.year = Number(year);
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.$or = [
      { question: { $regex: escapedSearch, $options: "i" } },
      { topic: { $regex: escapedSearch, $options: "i" } },
      { source: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;
  const [questions, total] = await Promise.all([
    QuestionBank.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    QuestionBank.countDocuments(query),
  ]);

  return {
    questions,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
};

const getQuestionById = async (id) => {
  const q = await QuestionBank.findById(id);
  if (!q) throw new AppError("Question not found", 404, "NOT_FOUND");
  return q;
};

const updateQuestion = async (id, data) => {
  // Prevent changing examId/subjectId after creation — those are structural
  const { examId: _e, subjectId: _s, courseId: _c, subject: _su, uploadedBy: _u, status: _st, ...safeData } = data;

  const q = await QuestionBank.findByIdAndUpdate(id, safeData, {
    new: true,
    runValidators: true,
  });
  if (!q) throw new AppError("Question not found", 404, "NOT_FOUND");
  return q;
};

const deleteQuestion = async (id) => {
  const q = await QuestionBank.findByIdAndDelete(id);
  if (!q) throw new AppError("Question not found", 404, "NOT_FOUND");
  topicIndexService
    .invalidateTopicIndex({ examId: q.examId, subjectId: q.subjectId, topic: q.topic })
    .catch(() => {});
  return q;
};

const bulkDelete = async (ids) => {
  // Fetch topics BEFORE deleting so we know what to invalidate
  const affected = await QuestionBank.find(
    { _id: { $in: ids } },
    { examId: 1, subjectId: 1, topic: 1 },
  ).lean();

  const result = await QuestionBank.deleteMany({ _id: { $in: ids } });

  const uniqueTopics = [
    ...new Map(
      affected.map((q) => [
        `${q.examId}::${q.subjectId}::${q.topic}`,
        { examId: q.examId, subjectId: q.subjectId, topic: q.topic },
      ]),
    ).values(),
  ];
  await Promise.allSettled(
    uniqueTopics.map((t) => topicIndexService.invalidateTopicIndex(t)),
  );

  return { deleted: result.deletedCount };
};

const bulkPublish = async (ids) => {
  // Fetch topics of affected questions BEFORE updating status
  const affected = await QuestionBank.find(
    { _id: { $in: ids }, status: "draft" },
    { examId: 1, subjectId: 1, topic: 1 },
  ).lean();

  const result = await QuestionBank.updateMany(
    { _id: { $in: ids }, status: "draft" },
    { $set: { status: "published" } }
  );
  if (result.matchedCount === 0) {
    throw new AppError("No matching draft questions found", 404, "NOT_FOUND");
  }

  // Invalidate each unique topic that had questions published
  const uniqueTopics = [
    ...new Map(
      affected.map((q) => [
        `${q.examId}::${q.subjectId}::${q.topic}`,
        { examId: q.examId, subjectId: q.subjectId, topic: q.topic },
      ]),
    ).values(),
  ];
  await Promise.allSettled(
    uniqueTopics.map((t) => topicIndexService.invalidateTopicIndex(t)),
  );

  return { published: result.modifiedCount };
};

const publishQuestion = async (id) => {
  const q = await QuestionBank.findByIdAndUpdate(
    id,
    { status: "published" },
    { new: true }
  );
  if (!q) throw new AppError("Question not found", 404, "NOT_FOUND");
  topicIndexService
    .invalidateTopicIndex({ examId: q.examId, subjectId: q.subjectId, topic: q.topic })
    .catch(() => {});
  return q;
};

const unpublishQuestion = async (id) => {
  const q = await QuestionBank.findByIdAndUpdate(
    id,
    { status: "draft" },
    { new: true }
  );
  if (!q) throw new AppError("Question not found", 404, "NOT_FOUND");
  topicIndexService
    .invalidateTopicIndex({ examId: q.examId, subjectId: q.subjectId, topic: q.topic })
    .catch(() => {});
  return q;
};

// ── Bulk Upload ───────────────────────────────────────────────────────────────

const parseCSVBuffer = (buffer) => {
  return parse(buffer, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  });
};

const parseJSONBuffer = (buffer) => {
  const text = buffer.toString("utf8");
  const data = JSON.parse(text);
  if (!Array.isArray(data)) {
    throw new AppError(
      "JSON file must be an array of questions",
      400,
      "INVALID_FORMAT"
    );
  }
  return data;
};

const normaliseRow = (row, rowIndex) => {
  const prefix = `Row ${rowIndex + 1}`;

  // Support both CSV (optionA/B/C/D) and JSON (options array) formats
  let options;
  if (row.options && Array.isArray(row.options)) {
    options = row.options;
  } else if (
    row.optionA !== undefined &&
    row.optionB !== undefined &&
    row.optionC !== undefined &&
    row.optionD !== undefined
  ) {
    options = [row.optionA, row.optionB, row.optionC, row.optionD]
      .map(String)
      .map((s) => s.trim());
    if (options.some((o) => o.length === 0)) {
      return {
        valid: false,
        error: `${prefix}: All four options must be non-empty strings`,
      };
    }
  } else {
    return {
      valid: false,
      error: `${prefix}: Missing options (need optionA-D or options array)`,
    };
  }

  const requiredFields = [
    "examId",
    "subjectId",
    "topic",
    "question",
    "difficulty",
  ];
  for (const field of requiredFields) {
    if (!row[field]) {
      return {
        valid: false,
        error: `${prefix}: Missing required field "${field}"`,
      };
    }
  }

  const answer = Number(row.answer);
  if (isNaN(answer) || answer < 0 || answer > 3) {
    return {
      valid: false,
      error: `${prefix}: "answer" must be 0, 1, 2, or 3`,
    };
  }

  if (!["easy", "medium", "hard"].includes(row.difficulty)) {
    return {
      valid: false,
      error: `${prefix}: "difficulty" must be easy, medium, or hard`,
    };
  }

  if (options.length !== 4) {
    return { valid: false, error: `${prefix}: Must have exactly 4 options` };
  }

  return {
    valid: true,
    data: {
      examId: row.examId,
      subjectId: row.subjectId,
      topic: row.topic,
      question: row.question,
      options,
      answer,
      explanation: row.explanation || "",
      difficulty: row.difficulty,
      keywords: parseKeywords(row.keywords),
      year: row.year ? Number(row.year) : null,
      source: row.source || "",
    },
  };
};

const bulkUpload = async (fileBuffer, mimeType, adminUserId) => {
  let rows;
  try {
    if (mimeType === "application/json") {
      rows = parseJSONBuffer(fileBuffer);
    } else {
      rows = parseCSVBuffer(fileBuffer);
    }
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(
      `File parse error: ${error.message}`,
      400,
      "PARSE_ERROR"
    );
  }

  if (rows.length === 0) {
    throw new AppError("File contains no rows", 400, "EMPTY_FILE");
  }

  if (rows.length > 500) {
    throw new AppError(
      "Maximum 500 questions per upload",
      400,
      "TOO_MANY_ROWS"
    );
  }

  // Validate all rows first
  const validRows = [];
  const errors = [];

  rows.forEach((row, idx) => {
    const result = normaliseRow(row, idx);
    if (result.valid) {
      validRows.push(result.data);
    } else {
      errors.push(result.error);
    }
  });

  if (validRows.length === 0) {
    return { saved: 0, errors };
  }

  // Resolve exam/subject refs — cache unique pairs to avoid repeated DB queries
  const refCache = {};
  const refErrors = [];
  const toInsert = [];

  for (let rowIdx = 0; rowIdx < validRows.length; rowIdx++) {
    const row = validRows[rowIdx];
    const cacheKey = `${row.examId}::${row.subjectId}`;

    if (!(cacheKey in refCache)) {
      const [exam, subject] = await Promise.all([
        Exam.findOne({ examId: row.examId }),
        Subject.findOne({ subjectId: row.subjectId, examId: row.examId }),
      ]);

      if (!exam) {
        refErrors.push(`Row ${rowIdx + 1}: examId="${row.examId}" — Exam not found`);
        refCache[cacheKey] = null;
        continue;
      }
      if (!subject) {
        refErrors.push(
          `Row ${rowIdx + 1}: subjectId="${row.subjectId}" examId="${row.examId}" — Subject not found for this exam`
        );
        refCache[cacheKey] = null;
        continue;
      }
      refCache[cacheKey] = {
        courseId: exam.courseId,
        subjectTitle: subject.title,
      };
    }

    const refs = refCache[cacheKey];
    if (!refs) continue;

    toInsert.push({
      ...row,
      courseId: refs.courseId,
      subject: refs.subjectTitle,
      status: "draft",
      uploadedBy: adminUserId,
    });
  }

  errors.push(...refErrors);

  if (toInsert.length === 0) {
    return { saved: 0, errors };
  }

  let insertResult;
  try {
    insertResult = await QuestionBank.insertMany(toInsert, { ordered: false });
    return { saved: insertResult.length, errors };
  } catch (err) {
    if (err.name === "MongoBulkWriteError" || err.name === "BulkWriteError") {
      const dbErrors = (err.writeErrors ?? []).map(
        (e) => `Row insert failed (index ${e.index}): ${e.errmsg ?? e.err?.errmsg ?? "unknown error"}`
      );
      errors.push(...dbErrors);
      const saved = toInsert.length - (err.writeErrors?.length ?? 0);
      return { saved, errors };
    }
    throw err;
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
