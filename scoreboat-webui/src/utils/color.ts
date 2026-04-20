export const getDifficultyColor = (difficulty?: string) => {
  switch (difficulty) {
    case "easy":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "medium":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case "hard":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
  }
};

export const getTypeColor = (type: string) => {
  switch (type) {
    case "flashcard":
      return "bg-linear-to-r from-emerald-500/90 to-emerald-600/90 text-emerald-200";
    case "question":
      return "bg-linear-to-r from-blue-500/90 to-blue-600/90 text-blue-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
  }
};

export const getUsageColor = (used: number, limit: number) => {
  const percent = (used / limit) * 100;

  if (percent < 50) return "from-emerald-400 to-green-500";
  if (percent < 80) return "from-yellow-400 to-orange-500";
  return "from-red-500 to-pink-600";
};
