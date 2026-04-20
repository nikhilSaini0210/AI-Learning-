import type { ReactNode } from "react";

export interface Column<T> {
  key: keyof T;
  label: string;
  render?: (row: T) => React.ReactNode;
}

export interface Message {
  type: "success" | "error";
  text: string;
  isNavigate?: boolean;
}

export type ModalType =
  | "success"
  | "error"
  | "warning"
  | "info"
  | "confirm"
  | "danger"
  | "default"
  | null;

export interface ModalStatus {
  isOpen: boolean;
  type: ModalType;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    message: string;
    code: string;
    details?: unknown;
  };
}

export interface ProviderProps {
  children: ReactNode;
}

export interface AdminContextType {
  loading: boolean;
  message: Message | null;
  dashboardStats: DashboardStats | null;
  pagination: Pagination | null;
  courseFilters: Filters[];
  examFilters: Filters[];
  filterLoading: boolean;
  users: User[];
  user: User | null;
  courses: Course[];
  course: Course | null;
  exams: Exam[];
  exam: Exam | null;
  subjects: Subject[];
  subject: Subject | null;
  modes: Mode[];
  mode: Mode | null;
  iPlans: IPlan[];
  iPlan: IPlan | null;

  paymentsDetails: PaymentDetails[];
  paymentDetail: PaymentDetails | null;
  userPayments: UserPaymentsDetails | null;

  subscriptionsDetails: SubscriptionDetails[];
  subDetails: SubDetails | null;

  coupons: Coupon[];
  coupon: Coupon | null;

  getDashboardStats: (args?: GetArgs) => Promise<void>;

  getAllUsers: (args?: GetArgs, args2?: GetSeacrhParams) => Promise<void>;
  createUser: (payload: CreateUserPayload) => Promise<void>;
  updateUser: (id: string, payload: UpdateUserPayload) => Promise<void>;
  getUserById: (id: string) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;

  blockUserTemporarily: (
    userId: string,
    days: number,
    reason?: string,
  ) => Promise<ApiResponse>;
  unblockUserTemporarily: (userId: string) => Promise<ApiResponse>;
  blockUserPermanently: (
    userId: string,
    reason?: string,
  ) => Promise<ApiResponse>;
  unblockUserPermanently: (userId: string) => Promise<ApiResponse>;

  getAllCourses: (args?: GetArgs, args2?: GetSeacrhParams) => Promise<void>;
  createCourse: (payload: CreateCoursePayload) => Promise<void>;
  updateCourse: (id: string, payload: UpdatePayload) => Promise<void>;
  getCourseById: (id: string) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  getCouseFilters: () => Promise<void>;

  getAllExams: (args?: GetArgs, args2?: GetSeacrhParams) => Promise<void>;
  createExam: (payload: CreateExamPayload) => Promise<void>;
  updateExam: (id: string, payload: UpdatePayload) => Promise<void>;
  deleteExam: (id: string) => Promise<void>;
  getExamById: (id: string) => Promise<void>;
  getExamFilters: () => Promise<void>;

  getAllSubjects: (args?: GetArgs, args2?: GetSeacrhParams) => Promise<void>;
  createSubject: (payload: CreateSubjectPayload) => Promise<void>;
  updateSubject: (id: string, payload: UpdatePayload) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  getSubjectById: (id: string) => Promise<void>;

  getAllModes: (args?: GetArgs, args2?: GetSeacrhParams) => Promise<void>;
  createMode: (payload: CreateModePayload) => Promise<void>;
  updateMode: (id: string, payload: UpdatePayload) => Promise<void>;
  deleteMode: (id: string) => Promise<void>;
  getModeById: (id: string) => Promise<void>;

  getAllPlans: (args?: GetArgs, args2?: GetSeacrhParams) => Promise<void>;
  createPlan: (payload: CreatePlanPayload) => Promise<ApiResponse>;
  deletePlan: (id: string) => Promise<ApiResponse>;

  // Campaigns
  campaigns?: unknown[];
  getAllCampaigns?: () => Promise<void>;
  createCampaign?: (payload: {
    name: string;
    description?: string;
    startsAt?: string;
    expiresAt?: string | null;
    promoConfig?: { maxExamsAllowed?: number };
  }) => Promise<ApiResponse>;
  generateCampaignLink?: (
    campaignId: string,
  ) => Promise<ApiResponse<{ url: string; token: string }>>;

  getAllPayments: (args?: GetArgs, filters?: PaymentFilters) => Promise<void>;
  getPaymentDetails: (paymentId: string) => Promise<void>;
  getUserPaymentHistory: (userId: string) => Promise<void>;
  exportPayments: (filters: PaymentFilters) => Promise<ApiResponse>;

  createSubscription: (payload: CreateSubscriptionPayload) => Promise<void>;
  getAllSubscriptions: (
    args?: GetArgs,
    filters?: SubscriptionFilters,
  ) => Promise<void>;
  getSubscriptionDetails: (subId: string) => Promise<void>;
  exportSubscriptions: (filters: SubscriptionFilters) => Promise<ApiResponse>;
  deactivateSubscription: (subscriptionId: string) => Promise<void>;
  reactivateSubscription: (subscriptionId: string) => Promise<void>;

  getAllCoupons: (p: GetCouponsParams) => Promise<void>;
  getCouponById: (id: string, loader: boolean) => Promise<void>;
}

export type GetArgs = {
  loader?: boolean;
};

export interface GetSeacrhParams {
  page?: number;
  limit?: number;
  search?: string;
  exam?: string;
  course?: string;
  verified?: string;
  promotional?: string;
  campaignId?: string;
  isActive?: string | undefined;
  courseId?: string;
  examId?: string;
  priceType?: string;
  sortBy?: string;
}

export interface Filters {
  label: string;
  value: string;
  identifier?: string;
}

export interface CreateSubscriptionPayload {
  userId: string;
  planType: string;
  startDate?: string;
  customDuration?: number;
  customExams?: number;
}

export interface CreateSubscriptionDTO {
  planType: "TRY" | "PRO";
  startDate?: string;
  customDuration?: number;
  customExams?: number;
}

export interface CreateUserPayload {
  email: string;
  username: string;
}

export interface CreateCoursePayload {
  courseId: string;
  title: string;
  isActive: boolean;
}

export interface CreateExamPayload {
  examId: string;
  courseId: string;
  title: string;
  isActive: boolean;
}

export interface CreateSubjectPayload {
  examId: string;
  courseId: string;
  subjectId: string;
  title: string;
  isActive: boolean;
}

export interface CreateModePayload {
  modeId: string;
  title: string;
  description: string;
  isActive: boolean;
}

export interface CreatePlanPayload {
  code: string;
  name: string;
  price: number;

  flashCardsPerWeek: number;

  mockTestsPerMonth?: number;
  examsPerMonth?: number;

  mockTestsTotal?: number;
  examsTotal?: number;

  durationMonths?: number | null;

  questionFormats: number[];
}

export type UpdatePlanPayload = Partial<CreatePlanPayload>;

export interface Pagination {
  limit: number;
  page: number;
  pages: number;
  total: number;
}

export interface UpdateUserPayload {
  roles?: string[];
  exam?: string;
  course?: string;
  username?: string;
  isVerified?: boolean;
}

export interface UpdatePayload {
  title?: string;
  isActive?: boolean;
  description?: string;
}

export interface PaymentMetadata {
  orderId: string;
  receipt: string;
}

export interface Payment {
  _id: string;
  userId: string;
  planType: "TRY" | "PRO";
  amount: string;
  currency: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED";
  email: string;
  attempts: number;
  paymentMethod: string;
  metadata: PaymentMetadata;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  _id: string;
  userId: string;
  planType: string;
  flashCardsPerWeek: number;
  flashCardsUsedThisWeek: number;
  flashCardsRemainingThisWeek: number;

  totalExams: number;
  examsUsed: number;
  examsRemaining: number;
  examsPerMonth?: number;
  examsUsedThisMonth?: number;
  examsRemainingThisMonth?: number;

  totalMockTests: number;
  mockTestsUsed: number;
  mockTestsRemaining: number;
  mockTestsPerMonth?: number;
  mockTestsUsedThisMonth?: number;
  mockTestsRemainingThisMonth?: number;

  questionFormats: number[];

  startDate: string;
  expiryDate: string;
  currentMonth: number;
  currentYear: number;

  isActive: boolean;

  createdAt: string;
  updatedAt: string;

  autoRenew: boolean;

  paymentId: string;
  payment?: Payment;
}

export interface BlockedBy {
  _id: string;
  username: string;
  email: string;
}

export interface User {
  _id: string;
  id?: string;
  username: string;
  email?: string;
  mobileCountryCode?: string;
  mobile?: string;
  planType?: string;
  course?: UserCourse;
  exam?: UserExam;
  exams?: UserExam[];
  googleId?: string;
  provider: "google" | "email" | "mobile" | string;

  roles: string[];
  subscription?: Subscription;

  isVerified?: boolean;
  isMobileVerified?: boolean;

  emailVerificationSentAt?: string;
  verifiedAt?: string;
  lastLogin?: string;
  passwordChangedAt?: string;

  isBlocked: boolean;
  isTemporarilyBlocked: boolean;
  isPermanentlyBlocked: boolean;
  temporaryBlockedUntil?: string;
  permanentBlockedAt?: string;
  blockedBy?: BlockedBy;
  blockReason?: string;

  createdAt?: string;
  updatedAt?: string;
}

export interface UserCourse {
  courseId: string;
  title: string;
}

export interface UserExam {
  examId: string;
  title: string;
}

export interface Course {
  courseId: string;
  createdAt: string;
  isActive: boolean;
  title: string;
  updatedAt: string;
  _id: string;
  exams: Exam[];
}

export interface Exam {
  courseId: string;
  createdAt: string;
  examId: string;
  isActive: boolean;
  title: string;
  updatedAt: string;
  _id: string;
  subjects: Subject[];
}

export interface Subject {
  courseId: string;
  createdAt: string;
  examId: string;
  isActive: boolean;
  subjectId: string;
  title: string;
  updatedAt: string;
  _id: string;
}

export interface Mode {
  modeId: string;
  title: string;
  description: string;
  isActive: boolean;
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export interface IPlan {
  _id: string;
  code: string;
  name: string;

  price: number;

  flashCardsPerWeek: number;

  mockTestsPerMonth?: number;
  examsPerMonth?: number;

  mockTestsTotal?: number;
  examsTotal?: number;

  durationMonths?: number | null;

  questionFormats: number[];

  isActive: boolean;

  totalMockTests: number;
  totalExams: number;

  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  _id: string;
  campaignId: string;
  title: string;
  description?: string;
  startsAt?: string;
  expiresAt?: string | null;
  isActive: boolean;
  promoExamQuota?: number;
  magicLink?: {
    url: string;
    token: string;
    generatedAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PaymentFilters {
  page?: number;
  limit?: number;
  status?: string;
  planType?: string;
  startDate?: string;
  endDate?: string;
  paidAt?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaymentMetadata {
  orderId: string;
  receipt: string;
}

export interface PaymentUser {
  _id: string;
  email: string;
  username: string;
}

export interface PaymentDetails {
  _id: string;
  userId: PaymentUser;
  amount: string;
  currency: string;
  planType: "TRY" | "PRO" | string;
  paymentMethod: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED" | string;
  email: string;

  razorpayOrderId: string;
  razorpayPaymentId: string;

  metadata: PaymentMetadata;

  attempts: number;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentStats {
  _id: string;
  count: number;
  totalAmount: number;
}

export interface UserPaymentsDetails {
  payments: PaymentDetails[];
  stats: PaymentStats[];
}

export interface PaymentRecord {
  "Payment ID": string;
  "Order ID": string;
  "Razorpay Payment ID": string;

  "User Name": string;
  Email: string;
  "Paid At": string;

  Amount: string;
  "Plan Type": string;
  "Payment Method": string;
  Status: "SUCCESS" | "FAILED" | "PENDING" | "CANCELLED" | string;

  "Failure Reason": string;
  Date: string;
}

export interface SubscriptionFilters {
  page?: number;
  limit?: number;
  planType?: string;
  isActive?: string;
  expiryStatus?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface SubscriptionDetails {
  _id: string;

  planType: "TRY" | "PRO" | string;
  isActive: boolean;
  autoRenew: boolean;

  startDate: string;
  expiryDate: string;

  currentMonth: number;
  currentYear: number;

  totalExams: number;
  examsPerMonth: number;
  examsRemaining: number;
  examsRemainingPerMonth: number;
  examsUsed: number;
  examsUsedPerMonth: number;

  questionFormats: number[];

  createdAt: string;
  updatedAt: string;

  paymentId: Payment;
  userId: PaymentUser;
}

export interface SubscriptionHealth {
  daysRemaining: number;
  usagePercentage: string;
  monthlyUsagePercentage: string;
  isExpiringSoon: boolean;
  isExpired: boolean;
}

export interface SubDetails {
  subscription: SubscriptionDetails;
  health: SubscriptionHealth;
}

export interface SubscriptionSummary {
  "Subscription ID": string;

  "User Name": string;
  Email: string;

  "Plan Type": "TRY" | "PRO" | string;
  Status: "Active" | "Inactive" | string;

  "Start Date": string;
  "Expiry Date": string;
  "Paid At": string;

  "Payment Amount": string;
  "Payment Status": "SUCCESS" | "FAILED" | "PENDING" | "CANCELLED" | string;

  "Total Exams": number;
  "Exams Per Month": number;

  "Exams Used": number;
  "Exams Remaining": number;

  "Monthly Used": number;
  "Monthly Remaining": number;
}

export interface GetDashboardParams {
  startDate: string;
  endDate: string;
}

interface Trend {
  thisMonth: number;
  lastMonth: number;
  growthPercent: string | number;
}

interface SubjectTrend extends Trend {
  subject: string;
}

interface ExamTrend extends Trend {
  exam: string;
}

interface MonthlyTrend {
  users: Trend;
  verifiedUsers: Trend;
  successPayments: Trend;
  failedPayments: Trend;
  cancelledPayments: Trend;
  pendingPayments: Trend;
  revenue: Trend;
  newSubscriptions: Trend;
  activeSubscriptions: Trend;
  proPlans: Trend;
  tryPlans: Trend;
  attemptedExam: Trend;
  submittedExam: Trend;
  avgScore: Trend;
  subjects: SubjectTrend[];
  exams: ExamTrend[];
}

export interface OverView {
  totalUsers: number;
  verifiedUsers: number;
  newUsersToday: number;

  totalPayments: number;
  successPayments: number;
  failedPayments: number;
  cancelledPayments: number;
  pendingPayments: number;

  totalRevenue: number;

  totalSubscriptions: number;
  activeSubscriptions: number;
  inActiveSubscriptions: number;
  expiredSubscriptions: number;

  proSubscriptions: number;
  trySubscriptions: number;

  totalExamsAttempted: number;
  submittedExams: number;

  uniqueUsers: number;
  avgScore: string;

  monthlyTrend: MonthlyTrend;
}

export interface DashboardStats {
  overview: OverView;
}

export type { Trend, SubjectTrend, ExamTrend, MonthlyTrend };

export interface UpdateAdminProfile {
  username?: string;
  password?: string;
}

// ── QuestionBank ──────────────────────────────────────────────────────────────

export interface QuestionBankItem {
  _id: string;
  examId: string;
  courseId: string;
  subjectId: string;
  subject: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  keywords: string[];
  year: number | null;
  source: string;
  status: "draft" | "published";
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuestionBankPayload {
  examId: string;
  subjectId: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation?: string;
  difficulty: "easy" | "medium" | "hard";
  keywords?: string[];
  year?: number | null;
  source?: string;
}

export interface QuestionBankFilters {
  examId?: string;
  subjectId?: string;
  status?: "draft" | "published" | "";
  difficulty?: "easy" | "medium" | "hard" | "";
  year?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface BulkUploadResult {
  saved: number;
  errors: string[];
}

// Email Campaign types
export interface EmailCampaignResult {
  email: string;
  status: "created" | "skipped" | "failed";
  note?: string;
  userId?: string;
  magicLoginUrl?: string;
}

export interface EmailCampaign {
  _id: string;
  name: string;
  planType: "FREE" | "TRY" | "PRO";
  status: "pending" | "processing" | "completed" | "failed";
  totalEmails: number;
  created: number;
  skipped: number;
  failed: number;
  results?: EmailCampaignResult[];
  createdBy: string;
  processingStartedAt?: string;
  completedAt?: string;
  isArchived: boolean;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmailCampaignPayload {
  name: string;
  planType: "FREE" | "TRY" | "PRO";
}

// MOBILE CAMPAIGN

export interface CreateMobileCampaignPayload {
  name: string;
  planType: "FREE" | "TRY" | "PRO";
}

export interface MobileCampaignResult {
  phone: string;
  countryCode: string;
  status: "created" | "skipped" | "failed";
  note?: string;
  userId?: string;
  magicLoginUrl?: string;
}

export interface MobileCampaign {
  _id: string;
  name: string;
  planType: "FREE" | "TRY" | "PRO";
  status: "pending" | "processing" | "completed" | "failed";
  totalPhones: number;
  created: number;
  skipped: number;
  failed: number;
  results?: MobileCampaignResult[];
  createdBy: string;
  processingStartedAt?: string;
  completedAt?: string;
  isArchived: boolean;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// COUPONS
export interface CreateCouponPayload {
  code: string;
  title: string;
  description?: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  maxDiscount?: number;
  minPurchase?: number;
  usageLimit?: number;
  startsAt?: string;
  expiresAt?: string;
  applicablePlans?: string[];
}

export interface GetCouponsParams {
  search?: string;
  isActive?: boolean;
  discountType?: "PERCENTAGE" | "FIXED";
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface Plan {
  _id: string;
  code: string;
  name: string;
  price: number;
}

export interface CouponUsage {
  userId: string;
  orderId: string;
  discountApplied: number;
  usedAt: string;
}

export interface CreatedBy {
  _id: string;
  username: string;
  email: string;
}

export interface Coupon {
  _id: string;
  code: string;
  title: string;
  description?: string;

  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  maxDiscount: number | null;

  minPurchase: number;

  usageLimit: number | null;
  usedCount: number;

  startsAt: string;
  expiresAt?: string;

  isActive: boolean;

  applicablePlans: Plan[];

  createdBy: CreatedBy;

  usageHistory: CouponUsage[];

  createdAt: string;
  updatedAt: string;
}
