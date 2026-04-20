export const validateQuestions = (data) => {
  if (!data || !Array.isArray(data.questions) || data.questions.length === 0) {
    console.warn("Validation failed: No questions array");
    return false;
  }

  return data.questions.every((q, idx) => {
    if (!q) {
      console.warn(`Question ${idx}: Missing question object`);
      return false;
    }

    if (typeof q.question !== "string" || q.question.length < 8) {
      console.warn(`Question ${idx}: Invalid question text`);
      return false;
    }

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      console.warn(`Question ${idx}: Invalid options (must be array of 4)`);
      return false;
    }

    if (q.options.some((opt) => typeof opt !== "string" || opt.length < 1)) {
      console.warn(`Question ${idx}: Invalid option values`);
      return false;
    }

    if (
      typeof q.correctAnswer !== "number" ||
      q.correctAnswer < 0 ||
      q.correctAnswer > 3
    ) {
      console.warn(`Question ${idx}: Invalid correctAnswer (must be 0-3)`);
      return false;
    }

    if (typeof q.explanation !== "string" || q.explanation.length < 10) {
      console.warn(`Question ${idx}: Invalid explanation`);
      return false;
    }

    if (!Array.isArray(q.keywords)) {
      q.keywords = [];
    }

    return true;
  });
};
