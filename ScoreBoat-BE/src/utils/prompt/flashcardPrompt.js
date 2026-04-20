export const createFlashcardPrompt = ({
  exam,
  subject,
  topic,
  difficulty,
  batchSize = 1,
  existingConcepts = [],
}) => {
  const limitedConceptList = existingConcepts.slice(0, 20);

  return `
You are an expert educator and competitive exam content creator.

Generate EXACTLY ${batchSize} UNIQUE flashcards for the ${exam} exam.

SUBJECT FOCUS: ${subject}
OVERALL TOPIC: ${topic}
DIFFICULTY LEVEL: ${difficulty}

STRICT RULES (DO NOT VIOLATE):
- Generate EXACTLY ${batchSize} flashcard${batchSize > 1 ? "s" : ""}
- Each flashcard must focus on ONE clear exam-relevant concept
- All ${batchSize} flashcards must cover DIFFERENT concepts
- "heading" must be a concise, concept-specific title (1-10 words)
- "concept" must be 2-4+ full sentences (40-80 words)
- Explain clearly with exam-oriented depth and examples
- Avoid generic or one-line definitions
- Include 3-6 relevant keywords for each
- Content must be factually correct and exam-relevant
${
  limitedConceptList.length
    ? `- DO NOT repeat or paraphrase these concepts:\n${limitedConceptList
        .map((c, i) => `  ${i + 1}. ${c.substring(0, 100)}...`)
        .join("\n")}`
    : ""
}

Respond in STRICT JSON only (no markdown, no explanation):

{
  "flashcards": [
    {
      "topic": "${topic}",
      "heading": "Concise concept title",
      "concept": "Detailed explanation with examples (40-80 words)",
      "difficulty": "${difficulty}",
      "keywords": ["keyword1", "keyword2", "keyword3"]
    }
  ]
}
`;
};
