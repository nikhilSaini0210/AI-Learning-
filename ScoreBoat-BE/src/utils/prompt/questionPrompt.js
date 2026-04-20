/**
 * Formats the pre-computed TopicIndex into a compact context card (~100 tokens).
 * Replaces the old 10-question reference block (~1,800 tokens).
 */
const formatTopicSummaryCard = (topicSummary, exam, subject, topic) => {
  const d = topicSummary.difficultyDistribution;
  const lines = [
    `TOPIC CONTEXT (${exam} — ${subject} — ${topic}):`,
    `Questions in bank: ${topicSummary.questionCount} | Split: ${d.easy}E / ${d.medium}M / ${d.hard}H`,
    `Key themes: ${topicSummary.topKeywords.slice(0, 10).join(", ")}`,
    `Style: ${topicSummary.styleSummary}`,
  ];
  if (topicSummary.sampleQuestion) {
    lines.push(`Example Q: "${topicSummary.sampleQuestion}"`);
  }
  lines.push(
    "Generate NEW questions in the SAME STYLE and DIFFICULTY LEVEL. Do NOT copy or rephrase the example.",
  );
  return lines.join("\n");
};

/**
 * Builds the AI prompt for MCQ generation.
 *
 * @param {object} params
 * @param {string} params.exam          - Exam name (e.g. "UPSC")
 * @param {string} params.subject       - Subject focus (e.g. "History")
 * @param {string} params.topic         - Topic (e.g. "Ancient India")
 * @param {string} params.difficulty    - "easy" | "medium" | "hard"
 * @param {string[]} params.sessionKeywords - Keywords already covered in this request
 *                                           (from questions generated in earlier batches).
 *                                           Replaces the old full question text avoid list.
 * @param {number} params.count         - Number of questions to generate
 * @param {object|null} params.topicSummary - TopicIndex document (or null for cold start)
 */
export const createQuizPrompt = ({
  exam,
  subject,
  topic,
  difficulty,
  sessionKeywords = [],
  count = 1,
  topicSummary = null,
}) => {
  const topicContextSection = topicSummary
    ? `\n${formatTopicSummaryCard(topicSummary, exam, subject, topic)}\n`
    : "";

  const avoidSection =
    sessionKeywords.length > 0
      ? `- Avoid repeating these concepts already covered in this session: ${sessionKeywords.slice(0, 30).join(", ")}`
      : "";

  return `
You are an expert question setter for the ${exam} exam.

SUBJECT FOCUS: ${subject}
OVERALL TOPIC: ${topic}
DIFFICULTY: ${difficulty.toUpperCase()}
${topicContextSection}
RULES (VERY IMPORTANT):
- Generate EXACTLY ${count} UNIQUE MCQ${count > 1 ? "s" : ""}
- All questions MUST belong to the given SUBJECT FOCUS
- Each question must be DISTINCT and cover different concepts
- Competitive exam level
- Each question must have 4 options only
- Only ONE correct answer per question
- correctAnswer must be index 0-3 (integer)
- Provide a clear explanation for each
- Provide 3-6 keywords for each
${avoidSection}

Respond in STRICT JSON only (no markdown, no comments).

FORMAT:
{
  "questions": [
    {
      "question": "Full question text here",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Detailed explanation here",
      "keywords": ["keyword1", "keyword2", "keyword3"]
    }
  ]
}
`;
};
