export const checkExamEligibility = (subscription) => {
  if (subscription.examsRemaining <= 0) {
    return {
      eligible: false,
      reason: "EXAM_LIMIT_REACHED",
    };
  }

  if (
    subscription.examsPerMonth > 0 &&
    subscription.examsRemainingThisMonth <= 0
  ) {
    return {
      eligible: false,
      reason: "MONTHLY_EXAM_LIMIT_REACHED",
    };
  }

  return {
    eligible: true,
    remaining: {
      total: subscription.examsRemaining,
      monthly: subscription.examsRemainingThisMonth,
    },
  };
};

export const checkMockEligibility = (subscription) => {
  if (subscription.mockTestsRemaining <= 0) {
    return {
      eligible: false,
      reason: "MOCK_TEST_LIMIT_REACHED",
    };
  }

  if (
    subscription.mockTestsPerMonth > 0 &&
    subscription.mockTestsRemainingThisMonth <= 0
  ) {
    return {
      eligible: false,
      reason: "MONTHLY_MOCK_TEST_LIMIT_REACHED",
    };
  }

  return {
    eligible: true,
    remaining: {
      total: subscription.mockTestsRemaining,
      monthly: subscription.mockTestsRemainingThisMonth,
    },
  };
};

export const checkFlashcardEligibility = (subscription) => {
  if (subscription.flashCardsRemainingThisWeek <= 0) {
    return {
      eligible: false,
      reason: "FLASHCARD_LIMIT_REACHED",
    };
  }

  return {
    eligible: true,
    remaining: {
      weekly: subscription.flashCardsRemainingThisWeek,
    },
  };
};
