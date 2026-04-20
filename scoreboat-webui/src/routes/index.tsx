import { lazy, Suspense, type FC } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import Layout from "../components/layout/layout";
import SimpleLayout from "../components/layout/SimpleLayout";
import RootRedirect from "./RootRedirect";
import PageTitleManager from "../seo/PageTitleManager";
import PageLoader from "../components/ui/PageLoader";
import { Toaster } from "react-hot-toast";
import { AdminRoutes } from "../admin/routes";

// Lazy-loaded page components
const LandingPage = lazy(() => import("../pages/LandingPage/LandingPage"));
const LoginPage = lazy(() => import("../pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("../pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(
  () => import("../pages/auth/ForgotPasswordPage"),
);
const EmailVerificationPage = lazy(
  () => import("../pages/auth/EmailVerificationPage"),
);
const EmailVerifiedPage = lazy(() => import("../pages/auth/EmailVerifiedPage"));
const DashboardPage = lazy(() => import("../pages/dashboard/DashboardPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));
const ProfilePage = lazy(() => import("../pages/Profile/ProfilePage"));
const StartTestPage = lazy(() => import("../pages/StartTest/StartTest"));
const ExamSelectionPage = lazy(
  () => import("../pages/StartTest/ExamSelectionPage"),
);
const SubjectSelectionPage = lazy(
  () => import("../pages/StartTest/SubjectSelectionPage"),
);
const ModelSelectionPage = lazy(
  () => import("../pages/StartTest/ModelSelectionPage"),
);
const TestInstructionsPage = lazy(
  () => import("../pages/StartTest/TestInstructionsPage"),
);
const LeaderboardPage = lazy(
  () => import("../pages/Leaderboard/LeaderboardPage"),
);
const FlashCardsPage = lazy(
  () => import("../pages/AIGeneratedPage/FlashCardsPage"),
);
const ExamGenerationPage = lazy(
  () => import("../pages/AIGeneratedPage/ExamGenerationPage"),
);
const PrepExamGenerationPage = lazy(
  () => import("../pages/AIGeneratedPage/PrepExamGenerationPage"),
);
const QuizResult = lazy(() => import("../pages/TestResult/QuizResult"));
const FlashcardSubmitPage = lazy(
  () => import("../pages/AIGeneratedPage/FlashcardSubmitPage"),
);
const ViewBookmarksPage = lazy(
  () => import("../pages/Bookmarks/ViewBookmarksPage"),
);
const BookmarkDetailsPage = lazy(
  () => import("../pages/Bookmarks/BookmarkDetailsPage"),
);
const PromoRequestPage = lazy(() => import("../pages/Promo/PromoRequestPage"));
const PromoLandingPage = lazy(() => import("../pages/Promo/PromoLandingPage"));
const TermsAndConditionsPage = lazy(
  () => import("../pages/LegalPages/TermsAndConditionsPage"),
);
const PrivacyPolicyPage = lazy(
  () => import("../pages/LegalPages/PrivacyPolicyPage"),
);
const BlogPage = lazy(() => import("../pages/Blog/BlogPage"));
const PaymentPage = lazy(() => import("../pages/Payment/PaymentPage"));
const PaymentSuccessPage = lazy(
  () => import("../pages/Payment/PaymentSuccessPage"),
);
const PaymentFailedPage = lazy(
  () => import("../pages/Payment/PaymentFailedPage"),
);
const UpgradePlanPage = lazy(
  () => import("../pages/UpgradePlan/UpgradePlanPage"),
);
const PaymentHistoryPage = lazy(
  () => import("../pages/Payment/PaymentHistoryPage"),
);
const CampaignMagicLoginPage = lazy(
  () => import("../pages/CampaignMagicLogin/CampaignMagicLoginPage"),
);

const AppRoutes: FC = () => {
  return (
    <BrowserRouter>
      <PageTitleManager />
      <Toaster position="top-center" />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<RootRedirect />} />
          <Route path="/admin" element={<RootRedirect />} />

          <Route element={<SimpleLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/blog/:slug" element={<BlogPage />} />
            <Route path="/promo/request" element={<PromoRequestPage />} />
            <Route path="/promo/:campaignId" element={<PromoLandingPage />} />
            <Route path="/magic-login" element={<CampaignMagicLoginPage />} />
            <Route path="/verify-email" element={<EmailVerificationPage />} />
            <Route path="/email-verified" element={<EmailVerifiedPage />} />
            <Route
              path="/terms-and-conditions"
              element={<TermsAndConditionsPage />}
            />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {AdminRoutes}

          <Route element={<ProtectedRoute />}>
            <Route element={<SimpleLayout />}>
              <Route path="/selection-course" element={<StartTestPage />} />
              <Route path="/exam-selection" element={<ExamSelectionPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<SimpleLayout />}>
              <Route path="/upgrade/:type?" element={<UpgradePlanPage />} />
              <Route path="/payment/:planType" element={<PaymentPage />} />
              <Route path="/payment-success" element={<PaymentSuccessPage />} />
              <Route
                path="/payment-failed/:paymentId?"
                element={<PaymentFailedPage />}
              />
            </Route>
            <Route element={<Layout />}>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/view-bookmarks" element={<ViewBookmarksPage />} />
              <Route
                path="/bookmark-details"
                element={<BookmarkDetailsPage />}
              />
              <Route
                path="/subject-selection"
                element={<SubjectSelectionPage />}
              />
              <Route path="/mode-selection" element={<ModelSelectionPage />} />
              <Route
                path="/test-instructions"
                element={<TestInstructionsPage />}
              />
              <Route path="/test-exam" element={<ExamGenerationPage />} />
              <Route path="/prep-test" element={<PrepExamGenerationPage />} />
              <Route path="/results" element={<QuizResult />} />
              <Route path="/flashcards" element={<FlashCardsPage />} />
              <Route path="/flashcard-end" element={<FlashcardSubmitPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/payment-history" element={<PaymentHistoryPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default AppRoutes;
