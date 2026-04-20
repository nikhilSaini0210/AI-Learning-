const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const buildDifficultyMix = (count = 5) => {
  const base = ["easy", "medium", "hard"];
  const result = [];

  const easyCount = Math.ceil(count * 0.4);
  const mediumCount = Math.ceil(count * 0.35);
  const hardCount = count - easyCount - mediumCount;

  for (let i = 0; i < easyCount; i++) result.push("easy");
  for (let i = 0; i < mediumCount; i++) result.push("medium");
  for (let i = 0; i < hardCount; i++) result.push("hard");

  return shuffleArray(result);
};

export const buildSubjectDistribution = (subjects, batchSize) => {
  if (!Array.isArray(subjects) || subjects.length === 0) {
    throw new Error("Subjects array is required");
  }

  if (subjects.length === 1) {
    return Array(batchSize).fill(subjects[0]);
  }

  const count = subjects.length;
  const base = Math.floor(batchSize / count);
  const remainder = batchSize % count;

  const plan = [];

  subjects.forEach((subject, index) => {
    const qty = base + (index < remainder ? 1 : 0);
    for (let i = 0; i < qty; i++) {
      plan.push(subject);
    }
  });

  return shuffleArray(plan);
};

export const getMostFrequent = (arr) => {
  const frequency = {};
  let maxCount = 0;
  let mostFrequent = arr[0];

  arr.forEach((item) => {
    frequency[item] = (frequency[item] || 0) + 1;
    if (frequency[item] > maxCount) {
      maxCount = frequency[item];
      mostFrequent = item;
    }
  });

  return mostFrequent;
};
