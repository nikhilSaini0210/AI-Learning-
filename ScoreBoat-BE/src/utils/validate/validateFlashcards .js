export const validateFlashcards = (data) => {
  if (
    !data ||
    !Array.isArray(data.flashcards) ||
    data.flashcards.length === 0
  ) {
    console.warn("Validation failed: No flashcards array");
    return false;
  }

  return data.flashcards.every((card, idx) => {
    if (!card) {
      console.warn(`Flashcard ${idx}: Missing flashcard object`);
      return false;
    }

    if (
      !card.concept ||
      typeof card.concept !== "string" ||
      card.concept.length < 20
    ) {
      console.warn(`Flashcard ${idx}: Invalid concept (too short or missing)`);
      return false;
    }

    if (
      !card.heading ||
      typeof card.heading !== "string" ||
      card.heading.length < 3
    ) {
      console.warn(`Flashcard ${idx}: Invalid heading (too short or missing)`);
      return false;
    }

    if (!Array.isArray(card.keywords)) {
      card.keywords = [];
    }
    
    if (card.topic && typeof card.topic !== "string") {
      console.warn(`Flashcard ${idx}: Invalid topic type`);
      return false;
    }

    if (
      card.difficulty &&
      !["easy", "medium", "hard"].includes(card.difficulty.toLowerCase())
    ) {
      console.warn(`Flashcard ${idx}: Invalid difficulty level`);
      card.difficulty = "medium";
    }

    return true;
  });
};
