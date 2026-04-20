import { AxiosError, InternalAxiosRequestConfig } from 'axios';

export interface QueueEntry {
  resolve: () => void;
  reject: (e: unknown) => void;
}

export interface BackendErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    details?: unknown;
  };
}

export interface ApiError extends AxiosError<BackendErrorResponse> {
  userMessage: string;
  code?: string;
  details?: unknown;
  status?: number;
  success: boolean;

  isNetworkError?: boolean;
  isRateLimited?: boolean;
  isServerError?: boolean;

  retryAfter?: string;
}

export interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _csrfRetry?: boolean;
}

export interface ApiResponse<T = unknown, P = unknown, C = unknown> {
  success: boolean;
  message?: string;
  pagination?: P;
  count?: C;
  data?: T;
}

// ─── Payload types ────────────────────────────────────────────────────────────

export type PlanType = 'FREE' | 'PRO' | 'TRY';

export interface AuthUser {
  _id: string;
  username: string;
  email: string;
  mobile: string;
  mobileCountryCode: string;
  planType: PlanType;
  roles: string[];
  isMobileVerified: boolean;
  isVerified: boolean;
  createdAt: string;
  course: Course;
  exam: Exam;
  exams: Exam[];
}

export interface Course {
  courseId: string;
  title: string;
  [key: string]: unknown;
}

export interface Exam {
  examId: string;
  title: string;
  [key: string]: unknown;
}

export interface Subject {
  _id: string;
  subjectId: string;
  examId: string;
  courseId: string;
  title: string;
}

export interface Modes {
  _id: string;
  modeId: Mode;
  title: string;
  description?: string;
}

export interface Plans {
  _id: string;
  code: PlanType;
  name: string;
  price: number;
  flashCardsPerWeek: number;
  mockTestsTotal?: number;
  examsTotal?: number;
  examsPerMonth?: number;
  mockTestsPerMonth?: number;
  questionFormats: number[];
  durationMonths: number;
  isActive: boolean;
}

export interface RecentExam {
  _id: string;
  exam: string;
  subject: string;
  topic: string;
  examDate: string;
  totalQuestions: number;
  attemptedQuestions: number;
  correct: number;
  incorrect: number;
  scorePercentage: number;
  timeTaken: number;
}

export interface Subscription {
  _id: string;
  userId: string;
  planType: PlanType;
  price: number;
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

  isActive: boolean;

  createdAt: string;
  updatedAt: string;
}

export interface AuthUserResponse {
  user: AuthUser;
  subscription: Subscription;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  isAcceptPrivacy: boolean;
}

export interface MobileRegPayload {
  mobile: string;
  username: string;
  mobileCountryCode: string;
  isAcceptPrivacy: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface OtpPayload {
  email: string;
  otp: string;
}

export interface MobileOtpPayload {
  mobile: string;
  mobileCountryCode: string;
  otp: string;
}

export interface ResetPwPayload {
  email: string;
  newPassword: string;
}

export interface GooglePayload {
  code: string;
  source: string;
}

export interface PromoMagicPayload {
  token: string;
}

export interface AddCourseExamPayload {
  course: Course;
  exam: Exam;
}

export interface StartExamPayload {
  exam: string;
  subject: string;
  topic: string;
  totalQuestions: number;
  mode: string;
}

export interface AttemptPayload {
  question: QuestionData;
  userAnswer: number | null;
  userTimeTaken: number;
  [k: string]: unknown;
}

export interface FlashcardData {
  topic: string;
  heading: string;
  concept: string;
  difficulty: Difficulty;
  keywords: string[];
  subject: string;
}

export interface QuestionData {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  keywords: string[];
  subject: string;
  difficulty: Difficulty;
}

export type Mode = 'take_exam' | 'prep_test' | 'flashcards' | string;

export interface Bookmark {
  _id: string;
  bookmarkType: BookmarkType;
  flashcard: Partial<FlashcardData>;
  question: Partial<QuestionData>;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export type SortOrder = 'asc' | 'desc';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type BookmarkType = 'all' | 'question' | 'flashcard';

export interface PageParams {
  bookmarkType?: BookmarkType;
  subject?: string;
  difficulty?: Difficulty;
  page?: number;
  limit?: number;
  sortOrder?: SortOrder;
  q?: string;
}

export interface LeaderboardParams extends PageParams {
  exam?: string;
}

export interface LeaderboardUser {
  _id: string;
  username: string;
  email: string;
}

export interface LeaderboardEntry {
  rank: number;
  _id: string;
  user: LeaderboardUser;
  exam: string;
  subject: string;
  topic: string;
  examDate: string;
  totalQuestions: number;
  attemptedQuestions: number;
  correct: number;
  incorrect: number;
  scorePercentage: number;
  timeTaken: number;
}

export interface LeaderboardData {
  topTen: LeaderboardEntry[];
  currentUser: LeaderboardEntry | null;
  totalParticipants: number;
}
export interface CreateOrderPayload {
  planType: PlanType;
  email?: string;
  mobile?: string;
  promoCode?: string;
}

export interface VerifyPayPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  paymentId: string;
}

export interface PayStatusPayload {
  paymentId: string;
  reason?: string;
}

export interface RetryPayPayload {
  paymentId: string;
}
export interface AddBookmarkPayload {
  bookmarkType: 'question' | 'flashcard';
  question?: QuestionData;
  flashcard?: FlashcardData;
}

export interface BookmarkSearch extends PageParams {
  q: string;
}

export interface DeleteManyPayload {
  bookmarkIds: string[];
}

export interface GenQPayload {
  exam: string;
  subject: string;
  topic: string;
  batchSize: number;
  isNewContext?: boolean;
}

export interface GenFcPayload {
  exam: string;
  subject: string;
  topic: string;
  batchSize: number;
  isNewContext?: boolean;
}

export interface CouponPayload {
  code: string;
  planId: string;
}

export interface ValidateCouponResponse {
  couponId: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  finalPrice: number;
  savings: number;
}

export interface Coupon {
  _id: string;
  code: string;
  title: string;
  description: string;
  discountType: string;
  discountValue: number;
  expiresAt: string;
  maxDiscount: number;
  minPurchase: number;
}
