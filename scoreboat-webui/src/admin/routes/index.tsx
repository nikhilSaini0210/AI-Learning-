import { lazy } from "react";
import { Route } from "react-router-dom";

import AdminRoute from "../components/lauout/AdminRoute";
import AdminLayout from "../components/lauout/AdminLayout";

// Lazy-loaded admin page components
const AdminDashboardPage = lazy(
  () => import("../pages/Dashboard/AdminDashboardPage "),
);
const AdminUserPage = lazy(() => import("../pages/User/AdminUserPage"));
const UserDetailView = lazy(() => import("../pages/User/UserDetailView"));
const AdminCoursesPage = lazy(
  () => import("../pages/Courses/AdminCoursesPage"),
);
const CourseDetailView = lazy(
  () => import("../pages/Courses/CourseDetailView"),
);
const AdminExamsPage = lazy(() => import("../pages/Exams/AdminExamsPage"));
const ExamDetailView = lazy(() => import("../pages/Exams/ExamDetailView"));
const AdminSubjectsPage = lazy(
  () => import("../pages/Subjects/AdminSubjectsPage"),
);
const SubjectDetailView = lazy(
  () => import("../pages/Subjects/SubjectDetailView"),
);
const AdminModesPage = lazy(() => import("../pages/Modes/AdminModesPage"));
const ModeDetailView = lazy(() => import("../pages/Modes/ModeDetailsView"));
const AdminPlansPage = lazy(() => import("../pages/Plans/AdminPlansPage"));
const PlanDetailsView = lazy(() => import("../pages/Plans/PlanDetailsView"));
const PaymentsListPage = lazy(
  () => import("../pages/Payments/PaymentsListPage"),
);
const PaymentDetailsView = lazy(
  () => import("../pages/Payments/PaymentDetailsView"),
);
const UserPaymentDetailsView = lazy(
  () => import("../pages/Payments/UserPaymentDetailsView"),
);
const SubscriptionPage = lazy(
  () => import("../pages/Subsciption/SubscriptionPage"),
);
const SubscritpionDetailsView = lazy(
  () => import("../pages/Subsciption/SubscritpionDetailsView"),
);
const AdminCampaignsPage = lazy(
  () => import("../pages/Campaigns/AdminCampaignsPage"),
);
const AdminCampaignCreatePage = lazy(
  () => import("../pages/Campaigns/AdminCampaignCreatePage"),
);
const AdminAiUsagePage = lazy(
  () => import("../pages/AiUsage/AdminAiUsagePage"),
);
const AdminQuestionBankPage = lazy(
  () => import("../pages/QuestionBank/AdminQuestionBankPage"),
);
const EmailCampaignsPage = lazy(
  () => import("../pages/EmailCampaigns/EmailCampaignsPage"),
);
const EmailCampaignDetailPage = lazy(
  () => import("../pages/EmailCampaigns/EmailCampaignDetailPage"),
);
const MobileCampaignsPage = lazy(
  () => import("../pages/MobileCampaigns/MobileCampaignsPage"),
);
const MobileCampaignDetailPage = lazy(
  () => import("../pages/MobileCampaigns/MobileCampaignDetailPage"),
);
const CouponPage = lazy(() => import("../pages/Coupons/CouponPage"));
const CouponDetailsPage = lazy(
  () => import("../pages/Coupons/CouponDetailsPage"),
);

export const AdminRoutes = (
  <Route element={<AdminRoute />}>
    <Route element={<AdminLayout />}>
      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      <Route path="/admin/users" element={<AdminUserPage />} />
      <Route path="/admin/user-details/:userId" element={<UserDetailView />} />
      <Route path="/admin/courses" element={<AdminCoursesPage />} />
      <Route
        path="/admin/course-details/:courseId"
        element={<CourseDetailView />}
      />
      <Route path="/admin/exams" element={<AdminExamsPage />} />
      <Route path="/admin/exam-details/:examId" element={<ExamDetailView />} />
      <Route path="/admin/subjects" element={<AdminSubjectsPage />} />
      <Route
        path="/admin/subject-details/:subjectId"
        element={<SubjectDetailView />}
      />
      <Route path="/admin/modes" element={<AdminModesPage />} />
      <Route path="/admin/mode-details/:modeId" element={<ModeDetailView />} />
      <Route path="/admin/plans" element={<AdminPlansPage />} />
      <Route path="/admin/plan-details/:planId" element={<PlanDetailsView />} />
      <Route path="/admin/payments" element={<PaymentsListPage />} />
      <Route
        path="/admin/payment-details/:paymentId"
        element={<PaymentDetailsView />}
      />
      <Route
        path="/admin/user-payments-details/:userId"
        element={<UserPaymentDetailsView />}
      />
      <Route path="/admin/subscriptions" element={<SubscriptionPage />} />
      <Route
        path="/admin/subscription-details/:subId"
        element={<SubscritpionDetailsView />}
      />
      <Route path="/admin/campaigns" element={<AdminCampaignsPage />} />
      <Route
        path="/admin/campaigns/create"
        element={<AdminCampaignCreatePage />}
      />
      <Route path="/admin/ai-usage" element={<AdminAiUsagePage />} />
      <Route path="/admin/question-bank" element={<AdminQuestionBankPage />} />
      <Route path="/admin/email-campaigns" element={<EmailCampaignsPage />} />
      <Route
        path="/admin/email-campaigns/:id"
        element={<EmailCampaignDetailPage />}
      />
      <Route path="/admin/mobile-campaigns" element={<MobileCampaignsPage />} />
      <Route
        path="/admin/mobile-campaigns/:id"
        element={<MobileCampaignDetailPage />}
      />
      <Route path="/admin/coupons" element={<CouponPage />} />
      <Route path="/admin/coupons-details/:id" element={<CouponDetailsPage />} />
    </Route>
  </Route>
);
