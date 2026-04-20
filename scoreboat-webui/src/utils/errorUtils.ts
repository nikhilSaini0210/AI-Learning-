export const getErrorText = (reason: string) => {
  switch (reason) {
    case "NO_ACTIVE_SUBSCRIPTION":
      return "You don’t have an active plan. Please subscribe to continue.";

    case "SUBSCRIPTION_EXPIRED":
      return "Your subscription has expired. Please renew your plan.";

    case "EXAM_LIMIT_REACHED":
      return "You have reached your total exam limit for this plan.";

    case "MONTHLY_EXAM_LIMIT_REACHED":
      return "You have reached your monthly exam limit. Please wait for the next month.";

    case "MOCK_TEST_LIMIT_REACHED":
      return "You have reached your total mock test limit for this plan.";

    case "MONTHLY_MOCK_TEST_LIMIT_REACHED":
      return "You have reached your monthly mock test limit. Please wait for the next month.";

    case "FLASHCARD_LIMIT_REACHED":
      return "You have reached your weekly flash card limit. Please try again next week.";

    default:
      return "You are not eligible to perform this action at the moment.";
  }
};
