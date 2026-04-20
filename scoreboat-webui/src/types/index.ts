import type { ReactNode } from "react";

//<==================================  AUTH PROVIDER  ================================================>
export interface ProviderProps {
  children: ReactNode;
}

//<=======================  API RESPONSES  ==============================>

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

//<====================================  USER INTREFACES  ============================================>
export interface User {
  _id: string;
  email: string;
  username: string;
  mobile: string;
  mobileCountryCode: string;
  isMobileVerified: string;
  roles: string[];
  isVerified: boolean;
  createdAt: string;
  course: AddCourse;
  exam: AddExam;
  exams: AddExam[];
  planType: string;
  mustChangePassword?: boolean;
}

export interface Subscription {
  _id: string;
  userId: string;
  planType: string;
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

export interface UserInfo {
  user: User | null;
  subscription: Subscription | null;
}

export interface AuthContextType {
  userInfo: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<ApiResponse>;
  loginWithOtp: (email: string) => Promise<void>;
  loginVerifyOtp: (email: string, otp: string) => Promise<void>;
  loginResendOtp: (email: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  resetPassword: (email: string, newPassword: string) => Promise<void>;
  resendOtp: (email: string) => Promise<void>;
  resendVerificationEmail: (email: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  changePassword: (
    newPassword: string,
    confirmNewPassword: string,
  ) => Promise<void>;
  addCourseAndExam: (course: AddCourse, exam: AddExam) => Promise<ApiResponse>;
  getMe: () => Promise<void>;
  hasRole: (role: string) => boolean;
  googleLogin: (code: string) => Promise<void>;
}

export interface AddCourse {
  courseId: string;
  title: string;
}

export interface AddExam {
  examId: string;
  title: string;
}

export interface RegisterData {
  email: string;
  password: string;
  username: string;
  isAcceptPrivacy: boolean;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RememberData {
  email: string;
  password: string;
  savedAt: number;
}

export interface ChangePasswordForm {
  newPassword: string;
  confirmNewPassword: string;
}

export type Page = "login" | "register" | "forgot-password" | "dashboard";

export interface Message {
  type: "success" | "error" | "loading";
  text: string;
  isNavigate?: boolean;
}

//<=============================  THEME INTERFACES  ==============================================>

export type Theme = "light" | "dark";

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

//<==============================  HARD CODE DATA INTERFACES  ===================================>

export type ModeColor = "blue" | "purple" | "green";

export type QuestionType = "short" | "medium" | "long";

export interface VerificationModalValue {
  isOpen: boolean;
  type: "mobile" | "email";
}

export interface QuestionOption {
  value: QuestionType;
  label: string;
  questions: number;
}

export interface InstructionSet {
  id: string;
  instructionType: string;
  noOfQuestions: QuestionOption[];
  instructions: string[];
}

// Selection types used by formatedValues utilities
export interface SelectionType {
  id: string;
  title: string;
  [key: string]: unknown;
}

export type NameSelectionType = Record<string, SelectionType[]>;

export interface AssessmentModes {
  take_exam: InstructionSet;
  prep_test: InstructionSet;
}

interface LoadingStep {
  text: string;
  duration: number;
}

export interface TypeBasedLoadingSteps {
  title: string;
  subtitle: string;
  loadingSteps: LoadingStep[];
}

export type QuizType = "prep_test" | "take_exam" | "flash_cards";

//<=========================  AI INTERFACES  ===================================================>
export interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  keywords: string[];
  subject: string;
  difficulty: string;
}

export interface AIQuestionPayload {
  exam: string;
  subject: string;
  topic: string;
  batchSize: number;
  isNewContext?: boolean;
  isSave?: boolean;
}

export interface QuestionResponse {
  questions: Question[];
}

export interface AIFlashcardPayload {
  exam: string;
  subject: string;
  topic: string;
  batchSize: number;
  isNewContext?: boolean;
  isSave?: boolean;
}

export interface Flashcard {
  topic: string;
  concept: string;
  keywords: string[];
  difficulty: string;
  heading: string;
  subject: string;
}

export interface AIContextType {
  loading: boolean;
  error: string | null;
  questionData: QuestionResponse | null;
  flashcardLoading: boolean;
  flashcards: Flashcard[];
  generateAIQUestions: (payload: AIQuestionPayload) => Promise<void>;
  generateAIFlashcards: (payload: AIFlashcardPayload) => Promise<void>;
  clearQuestion: () => void;
}

//<============================  EXAM INTERFACES  ==================================================>

export interface StartExamContextType {
  examResult: ExamResult | null;
  recentExams: ExamResult[];
  leaderBoards: LeaderboardResult | null;
  startExam: (payload: StartExamPayload) => Promise<void>;
  updateExam: (payload: UpdateExamPayload, examId: string) => Promise<void>;
  submitExam: (payload: UpdateExamPayload, examId: string) => Promise<void>;
  recentExam: (limit?: number) => Promise<void>;
  getLeaderBoard: (exam: string) => Promise<void>;
  getResultById: (examId: string) => Promise<void>;
  checkEligibility: (
    query: string,
  ) => Promise<ApiResponse<{ eligible: boolean; reason?: string }>>;
}

export interface StartExamPayload {
  exam: string;
  subject: string;
  topic: string;
  totalQuestions: number;
  mode: string;
}

export interface UpdateExamPayload {
  question: BookmarkQuestion;
  userAnswer: number | null;
  userTimeTaken: number;
}

interface ExamUser {
  _id: string;
  id: string;
  username: string;
  email: string;
}

export interface ExamResult {
  _id: string;
  rank?: number;
  user: ExamUser;
  exam: string;
  subject: string;
  topic: string;
  examDate: string;
  startTime?: string;
  endTIme?: string;
  timeTaken: number;
  totalQuestions: number;
  attemptedQuestions: number;
  correct: number;
  incorrect: number;
  scorePercentage: number;
  isSubmitted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardResult {
  totalParticipants: number;
  topTen: ExamResult[];
}

//<=======================  BOOKMARK API INTERFACE  ============================>

export interface BookmarkContextType {
  loading: boolean;
  message: Message | null;
  bookmarks: Bookmark[];
  bookmark: Bookmark | null;
  bookmarkPagination: Pagination | null;
  resetAllBookmarkStates: () => void;
  resetBookmarks: () => void;
  addToBookmark: (
    payload: AddBookmarkPayload,
    loader?: boolean,
  ) => Promise<void>;
  getAllBookmarks: (
    params?: GetBookmarksParams,
    loader?: boolean,
  ) => Promise<void>;
  removeToBookmark: (bookmarkId: string, loader?: boolean) => Promise<void>;
  searchBookmarks: (
    params: SearchBookmarksParams,
    loader?: boolean,
  ) => Promise<void>;
  removeMultipleBookmark: (
    payload: string[],
    loader?: boolean,
  ) => Promise<void>;
  getBookmarkById: (bookmarkId: string, loader?: boolean) => Promise<void>;
}

export interface BookmarkQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  keywords?: string[];
  subject?: string;
  difficulty: string;
}

export interface BookmarkFlashcard {
  topic: string;
  heading?: string;
  concept: string;
  difficulty: string;
  keywords?: string[];
  subject?: string;
}

export interface Bookmark {
  _id: string;
  user: string;
  bookmarkType: string;

  question: BookmarkQuestion;
  flashcard: BookmarkFlashcard;

  createdAt: string;
  updatedAt: string;
}

export type AddBookmarkPayload =
  | {
      bookmarkType: "question";
      question: BookmarkQuestion;
      flashcard?: never;
    }
  | {
      bookmarkType: "flashcard";
      flashcard: BookmarkFlashcard;
      question?: never;
    };

export interface Pagination {
  limit: number;
  page: number;
  pages: number;
  total: number;
}

export type SortOrder = "asc" | "desc";
export type Difficulty = "all" | "easy" | "medium" | "hard";
export type BookmarkType = "all" | "question" | "flashcard";

export interface BookmarkFilters {
  type: BookmarkType;
  difficulty: Difficulty;
  sortOrder: SortOrder;
  subject: "all" | string;
  page: number;
  limit: number;
}

export interface GetBookmarksParams {
  bookmarkType?: BookmarkType;
  subject?: string;
  difficulty?: Difficulty;
  page?: number;
  limit?: number;
  sortOrder?: SortOrder;
}

export interface SearchBookmarksParams {
  q: string;
  bookmarkType?: BookmarkType;
  subject?: string;
  difficulty?: Difficulty;
  page?: number;
  limit?: number;
}

//<================= PUBLIC INTERFACES ======================>
export interface PublicContextType {
  publicLoading: boolean;
  publicMessage: Message | null;
  publicCourses: PublicCatalogItem[];
  publicExams: PublicCatalogItem[];
  publicSubjects: PublicCatalogItem[];
  publicModes: PublicCatalogItem[];
  publicPlans: PublicPricingPlan[];

  getActiveCourses: (params?: PublicSearchParams) => Promise<void>;
  getActiveExams: (params?: PublicSearchParams) => Promise<void>;
  getActiveSubjects: (params?: PublicSearchParams) => Promise<void>;
  getActiveModes: (params?: PublicSearchParams) => Promise<void>;
  getActivePlans: (params?: PublicSearchParams) => Promise<void>;
}

export interface PublicCatalogItem {
  _id: string;
  title: string;
  courseId: string;
  examId?: string;
  subjectId?: string;
  modeId?: string;
  description?: string;
}

export interface PublicSearchParams {
  search?: string;
  courseId?: string;
  examId?: string;
  subjectId?: string;
  modeId?: string;
  limit?: number | undefined;
}

export interface PublicPricingPlan {
  _id: string;
  name: string;
  code: string;
  price: number;
  discountPercentage?: number;
  mrp?: number;
  flashCardsPerWeek: number;

  mockTestsTotal?: number;
  mockTestsPerMonth?: number;
  totalMockTests?: number;

  examsTotal?: number;
  examsPerMonth?: number;
  totalExams?: number;

  durationMonths: number | null;
  questionFormats: number[];
}

export interface CouponPayload {
  code: string;
  planId: string;
}

export interface ValidateCouponResponse {
  couponId: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  finalPrice: number;
  savings: number;
}

export interface Coupon {
  _id: string;
  code: string;
  title: string;
  description: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  expiresAt: string;
  maxDiscount: number;
  minPurchase: number;
}
