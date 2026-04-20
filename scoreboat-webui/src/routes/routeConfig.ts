export type RouteMeta = {
  path: string;
  title: string | ((params?: URLSearchParams) => string);
};

export const routeMeta: RouteMeta[] = [
  {
    path: "/",
    title: "ScoreBoat | Smart Learning, Practice & Exam Success",
  },
  { path: "/login", title: "Login | ScoreBoat" },
  { path: "/register", title: "Register | ScoreBoat" },
  { path: "/verify-email", title: "Verify Email | ScoreBoat" },
  { path: "/forgot-password", title: "Forgot Password | ScoreBoat" },
  { path: "/email-verified", title: "Email Verification | ScoreBoat" },
  { path: "/magic-login", title: "Magic Link Verification | ScoreBoat" },
  { path: "/terms-and-conditions", title: "Terms & Conditions | ScoreBoat" },
  { path: "/privacy-policy", title: "Privacy Policy | ScoreBoat" },

  { path: "/dashboard", title: "Dashboard | ScoreBoat" },
  { path: "/profile", title: "My Profile | ScoreBoat" },
  { path: "/view-bookmarks", title: "My Bookmarks | ScoreBoat" },
  { path: "/bookmark-details", title: "Bookmark Details | ScoreBoat" },

  { path: "/selection-course", title: "Select Course | ScoreBoat" },
  { path: "/exam-selection", title: "Select Exam | ScoreBoat" },
  { path: "/subject-selection", title: "Select Subject | ScoreBoat" },
  { path: "/mode-selection", title: "Select Mode | ScoreBoat" },

  {
    path: "/test-instructions",
    title: (params) =>
      `Instructions${
        params?.get("exam") ? " - " + params.get("exam") : ""
      } | ScoreBoat`,
  },

  {
    path: "/test-exam",
    title: (params) =>
      `Exam${
        params?.get("exam") ? " - " + params.get("exam") : ""
      } | ScoreBoat`,
  },

  { path: "/prep-test", title: "Mock Test | ScoreBoat" },
  { path: "/results", title: "Test Results | ScoreBoat" },

  { path: "/flashcards", title: "Flashcards | ScoreBoat" },
  { path: "/flashcard-end", title: "Flashcards Completed | ScoreBoat" },

  { path: "/leaderboard", title: "Leaderboard | ScoreBoat" },

  { path: "/upgrade", title: "Upgrade Plan | ScoreBoat" },

  {
    path: "/payment/:planType",
    title: (params) =>
      `Checkout${
        params?.get("planType") ? " - " + params.get("planType") : ""
      } | ScoreBoat`,
  },
  { path: "/payment-success", title: "Payment Successful | ScoreBoat" },
  { path: "/payment-failed", title: "Payment Failed | ScoreBoat" },
  { path: "/payment-history", title: "Payment History | ScoreBoat" },

  { path: "*", title: "Page Not Found | ScoreBoat" },
];
