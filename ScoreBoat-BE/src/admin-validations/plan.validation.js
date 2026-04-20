import AppError from "../utils/AppError.js";

export const validatePlanPayload = (payload, isUpdate = false) => {
  const {
    code,
    name,
    price,
    flashCardsPerWeek,
    mockTestsPerMonth,
    examsPerMonth,
    mockTestsTotal,
    examsTotal,
    durationMonths,
    questionFormats,
  } = payload;

  // ---------- BASIC REQUIRED ----------
  if (!isUpdate) {
    if (!code) {
      throw new AppError("Plan code is required", 400, "PLAN_CODE_REQUIRED");
    }

    if (!name) {
      throw new AppError("Plan name is required", 400, "PLAN_NAME_REQUIRED");
    }
  }

  if (price !== undefined && price < 0) {
    throw new AppError("Price cannot be negative", 400, "INVALID_PRICE");
  }

  if (
    flashCardsPerWeek !== undefined &&
    flashCardsPerWeek < 0
  ) {
    throw new AppError(
      "Flash cards per week cannot be negative",
      400,
      "INVALID_FLASHCARD_LIMIT"
    );
  }

  // ---------- QUESTION FORMAT ----------
  if (questionFormats !== undefined) {
    if (
      !Array.isArray(questionFormats) ||
      questionFormats.length === 0
    ) {
      throw new AppError(
        "Question formats must be a non-empty array",
        400,
        "INVALID_QUESTION_FORMAT"
      );
    }

    const invalid = questionFormats.some(
      (q) => typeof q !== "number" || q <= 0
    );

    if (invalid) {
      throw new AppError(
        "Question formats must contain positive numbers only",
        400,
        "INVALID_QUESTION_FORMAT"
      );
    }
  }

  // ---------- FREE PLAN RULE ----------
  if (mockTestsTotal !== undefined || examsTotal !== undefined) {
    if (
      mockTestsPerMonth !== undefined ||
      examsPerMonth !== undefined ||
      durationMonths !== undefined
    ) {
      throw new AppError(
        "Total-based plans cannot have monthly limits or duration",
        400,
        "INVALID_PLAN_CONFIGURATION"
      );
    }

    if (
      mockTestsTotal !== undefined &&
      mockTestsTotal < 0
    ) {
      throw new AppError(
        "Mock tests total cannot be negative",
        400,
        "INVALID_MOCK_TEST_LIMIT"
      );
    }

    if (
      examsTotal !== undefined &&
      examsTotal < 0
    ) {
      throw new AppError(
        "Exams total cannot be negative",
        400,
        "INVALID_EXAM_LIMIT"
      );
    }
  }

  // ---------- PAID PLAN RULE ----------
  if (
    mockTestsPerMonth !== undefined ||
    examsPerMonth !== undefined ||
    durationMonths !== undefined
  ) {
    if (
      mockTestsTotal !== undefined ||
      examsTotal !== undefined
    ) {
      throw new AppError(
        "Monthly-based plans cannot have total limits",
        400,
        "INVALID_PLAN_CONFIGURATION"
      );
    }

    if (!mockTestsPerMonth || mockTestsPerMonth <= 0) {
      throw new AppError(
        "Mock tests per month is required",
        400,
        "INVALID_MOCK_TEST_LIMIT"
      );
    }

    if (!examsPerMonth || examsPerMonth <= 0) {
      throw new AppError(
        "Exams per month is required",
        400,
        "INVALID_EXAM_LIMIT"
      );
    }

    if (!durationMonths || durationMonths <= 0) {
      throw new AppError(
        "Plan duration is required",
        400,
        "INVALID_PLAN_DURATION"
      );
    }
  }

  return true;
};
