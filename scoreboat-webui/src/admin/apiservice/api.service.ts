import { axiosInstance } from "../../utils/axios.config";
import type {
  ApiResponse,
  BulkUploadResult,
  Course,
  CreateCoursePayload,
  CreateExamPayload,
  CreateModePayload,
  CreatePlanPayload,
  CreateQuestionBankPayload,
  CreateSubjectPayload,
  CreateSubscriptionPayload,
  CreateUserPayload,
  DashboardStats,
  Exam,
  Filters,
  GetSeacrhParams,
  IPlan,
  Mode,
  Pagination,
  PaymentDetails,
  PaymentFilters,
  PaymentRecord,
  PaymentStats,
  QuestionBankFilters,
  QuestionBankItem,
  Subject,
  SubscriptionDetails,
  SubscriptionFilters,
  SubscriptionHealth,
  SubscriptionSummary,
  UpdateAdminProfile,
  UpdatePayload,
  UpdateUserPayload,
  User,
  EmailCampaign,
  CreateEmailCampaignPayload,
  MobileCampaign,
  CreateMobileCampaignPayload,
  CreateCouponPayload,
  GetCouponsParams,
  Coupon,
} from "../types";

class ApiService {
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    const response = await axiosInstance.get("/admin/dashboard");
    return response.data;
  }

  // UPDATE ADMIN PROFILE
  async updateAdminProfile({
    username,
    password,
  }: UpdateAdminProfile): Promise<ApiResponse> {
    const response = await axiosInstance.put("/admin/profile", {
      username: username,
      password: password,
    });
    return response.data;
  }

  // USERS----------->
  async getAllUsers(
    params: GetSeacrhParams = {},
  ): Promise<ApiResponse<{ users: User[]; pagination: Pagination }>> {
    const response = await axiosInstance.get("/admin/users", {
      params,
    });
    return response.data;
  }

  async createUser(payload: CreateUserPayload): Promise<ApiResponse> {
    const response = await axiosInstance.post(`/admin/users`, payload);
    return response.data;
  }

  async updateUser(
    id: string,
    payload: UpdateUserPayload,
  ): Promise<ApiResponse> {
    const response = await axiosInstance.put(`/admin/users/${id}`, payload);
    return response.data;
  }

  async deleteUser(id: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(`/admin/users/${id}`);
    return response.data;
  }

  async getUserById(id: string): Promise<ApiResponse<User>> {
    const response = await axiosInstance.get(`/admin/users/${id}`);
    return response.data;
  }

  async blockUserTemporarily(
    userId: string,
    days: number,
    reason?: string,
  ): Promise<ApiResponse> {
    const response = await axiosInstance.post(
      `/admin/users/${userId}/block/temporary`,
      { days, reason },
    );
    return response.data;
  }

  async unblockUserTemporarily(userId: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(
      `/admin/users/${userId}/block/temporary`,
    );
    return response.data;
  }

  async blockUserPermanently(
    userId: string,
    reason?: string,
  ): Promise<ApiResponse> {
    const response = await axiosInstance.post(
      `/admin/users/${userId}/block/permanent`,
      { reason },
    );
    return response.data;
  }

  async unblockUserPermanently(userId: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(
      `/admin/users/${userId}/block/permanent`,
    );
    return response.data;
  }

  // COURSES------------->
  async getAllCourses(
    params: GetSeacrhParams = {},
  ): Promise<ApiResponse<{ courses: Course[]; pagination: Pagination }>> {
    const response = await axiosInstance.get("/admin/courses", {
      params,
    });
    return response.data;
  }

  async createCourse(payload: CreateCoursePayload): Promise<ApiResponse> {
    const response = await axiosInstance.post(`/admin/courses`, payload);
    return response.data;
  }

  async updateCourse(id: string, payload: UpdatePayload): Promise<ApiResponse> {
    const response = await axiosInstance.put(`/admin/courses/${id}`, payload);
    return response.data;
  }

  async deleteCourse(id: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(`/admin/courses/${id}`);
    return response.data;
  }

  async getCourseById(id: string): Promise<ApiResponse<Course>> {
    const response = await axiosInstance.get(`/admin/courses/${id}`);
    return response.data;
  }

  async getCouseFilters(): Promise<ApiResponse<Filters[]>> {
    const response = await axiosInstance.get("/admin/courses/filters");
    return response.data;
  }

  // EXAMS------------->
  async getAllExams(
    params: GetSeacrhParams = {},
  ): Promise<ApiResponse<{ exams: Exam[]; pagination: Pagination }>> {
    const response = await axiosInstance.get("/admin/exams", {
      params,
    });
    return response.data;
  }

  async createExam(payload: CreateExamPayload): Promise<ApiResponse> {
    const response = await axiosInstance.post(`/admin/exams`, payload);
    return response.data;
  }

  async updateExam(id: string, payload: UpdatePayload): Promise<ApiResponse> {
    const response = await axiosInstance.put(`/admin/exams/${id}`, payload);
    return response.data;
  }

  async deleteExam(id: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(`/admin/exams/${id}`);
    return response.data;
  }

  async getExamById(id: string): Promise<ApiResponse<Exam>> {
    const response = await axiosInstance.get(`/admin/exams/${id}`);
    return response.data;
  }

  async getExamFilters(): Promise<
    ApiResponse<{ examFilters: Filters[]; courseFilters: Filters[] }>
  > {
    const response = await axiosInstance.get("/admin/exams/filters");
    return response.data;
  }

  // SUBJECTS-------------->
  async getAllSubjects(
    params: GetSeacrhParams = {},
  ): Promise<ApiResponse<{ subjects: Subject[]; pagination: Pagination }>> {
    const response = await axiosInstance.get("/admin/subjects", {
      params,
    });
    return response.data;
  }

  async createSubject(payload: CreateSubjectPayload): Promise<ApiResponse> {
    const response = await axiosInstance.post(`/admin/subjects`, payload);
    return response.data;
  }

  async updateSubject(
    id: string,
    payload: UpdatePayload,
  ): Promise<ApiResponse> {
    const response = await axiosInstance.put(`/admin/subjects/${id}`, payload);
    return response.data;
  }

  async deleteSubject(id: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(`/admin/subjects/${id}`);
    return response.data;
  }

  async getSubjectById(id: string): Promise<ApiResponse<Subject>> {
    const response = await axiosInstance.get(`/admin/subjects/${id}`);
    return response.data;
  }

  // MODES-------------->
  async getAllModes(
    params: GetSeacrhParams = {},
  ): Promise<ApiResponse<{ modes: Mode[]; pagination: Pagination }>> {
    const response = await axiosInstance.get("/admin/modes", {
      params,
    });
    return response.data;
  }

  async createMode(payload: CreateModePayload): Promise<ApiResponse> {
    const response = await axiosInstance.post(`/admin/modes`, payload);
    return response.data;
  }

  async updateMode(id: string, payload: UpdatePayload): Promise<ApiResponse> {
    const response = await axiosInstance.put(`/admin/modes/${id}`, payload);
    return response.data;
  }

  async deleteMode(id: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(`/admin/modes/${id}`);
    return response.data;
  }

  async getModeById(id: string): Promise<ApiResponse<Mode>> {
    const response = await axiosInstance.get(`/admin/modes/${id}`);
    return response.data;
  }

  // PAYMENTS------------------>
  async getAllPayments(
    filters?: PaymentFilters,
  ): Promise<
    ApiResponse<{ payments: PaymentDetails[]; pagination: Pagination }>
  > {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, String(value));
        }
      });
    }
    const response = await axiosInstance.get(
      `/admin/payments?${params.toString()}`,
    );
    return response.data;
  }

  async getPaymentDetails(
    paymentId: string,
  ): Promise<ApiResponse<{ payment: PaymentDetails }>> {
    const response = await axiosInstance.get(`/admin/payments/${paymentId}`);
    return response.data;
  }

  async getUserPaymentHistory(
    userId: string,
  ): Promise<
    ApiResponse<{ payments: PaymentDetails[]; stats: PaymentStats[] }>
  > {
    const response = await axiosInstance.get(`/admin/payments/user/${userId}`);
    return response.data;
  }

  async exportPayments(
    filters: PaymentFilters,
  ): Promise<ApiResponse<{ data: PaymentRecord[] }>> {
    const response = await axiosInstance.post("/admin/payments/export", {
      filters,
    });
    return response.data;
  }

  // SUBSCRIPTIONS--------------->
  async createSubscription(
    payload: CreateSubscriptionPayload,
  ): Promise<ApiResponse> {
    const response = await axiosInstance.post("/admin/subscriptions", payload);
    return response.data;
  }

  async getAllSubscriptions(filters?: SubscriptionFilters): Promise<
    ApiResponse<{
      subscriptions: SubscriptionDetails[];
      pagination: Pagination;
    }>
  > {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, String(value));
        }
      });
    }

    const response = await axiosInstance.get(
      `/admin/subscriptions?${params.toString()}`,
    );
    return response.data;
  }

  async getSubscriptionDetails(subId: string): Promise<
    ApiResponse<{
      subscription: SubscriptionDetails;
      health: SubscriptionHealth;
    }>
  > {
    const response = await axiosInstance.get(`/admin/subscriptions/${subId}`);
    return response.data;
  }

  async deactivateSubscription(subscriptionId: string): Promise<ApiResponse> {
    const response = await axiosInstance.post(
      `/admin/subscriptions/${subscriptionId}/deactivate`,
    );
    return response.data;
  }

  async reactivateSubscription(subscriptionId: string): Promise<ApiResponse> {
    const response = await axiosInstance.post(
      `/admin/subscriptions/${subscriptionId}/reactivate`,
    );
    return response.data;
  }

  async exportSubscriptions(
    filters: SubscriptionFilters,
  ): Promise<ApiResponse<{ data: SubscriptionSummary[] }>> {
    const response = await axiosInstance.post("/admin/subscriptions/export", {
      filters,
    });
    return response.data;
  }

  //---------PLANS------------------>
  async getAllPlans(
    params: GetSeacrhParams = {},
  ): Promise<ApiResponse<{ plans: IPlan[]; pagination: Pagination }>> {
    const response = await axiosInstance.get("/admin/plans", {
      params,
    });
    return response.data;
  }

  async createPlan(payload: CreatePlanPayload): Promise<ApiResponse> {
    const response = await axiosInstance.post(`/admin/plans`, payload);
    return response.data;
  }

  async deletePlan(id: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(`/admin/plans/${id}`);
    return response.data;
  }

  // CAMPAIGNS ------------------>
  async getAllCampaigns(): Promise<ApiResponse> {
    const response = await axiosInstance.get(`/admin/campaigns`);
    return response.data;
  }

  async createCampaign(payload: {
    name: string;
    description?: string;
    startsAt?: string;
    expiresAt?: string | null;
    promoConfig?: { maxExamsAllowed?: number };
  }): Promise<ApiResponse> {
    const response = await axiosInstance.post(`/admin/campaigns`, payload);
    return response.data;
  }

  async generateCampaignLink(
    campaignId: string,
  ): Promise<ApiResponse<{ url: string; token: string }>> {
    const response = await axiosInstance.post(
      `/admin/campaigns/${encodeURIComponent(campaignId)}/generate-link`,
    );
    return response.data;
  }

  // ── QUESTION BANK ──────────────────────────────────────────────────────────

  async getQuestionBankList(
    params: QuestionBankFilters = {},
  ): Promise<
    ApiResponse<{ questions: QuestionBankItem[]; pagination: Pagination }>
  > {
    const response = await axiosInstance.get("/admin/question-bank", {
      params,
    });
    return response.data;
  }

  async createQuestionBankItem(
    payload: CreateQuestionBankPayload,
  ): Promise<ApiResponse<QuestionBankItem>> {
    const response = await axiosInstance.post("/admin/question-bank", payload);
    return response.data;
  }

  async getQuestionBankItemById(
    id: string,
  ): Promise<ApiResponse<QuestionBankItem>> {
    const response = await axiosInstance.get(`/admin/question-bank/${id}`);
    return response.data;
  }

  async updateQuestionBankItem(
    id: string,
    payload: Partial<CreateQuestionBankPayload>,
  ): Promise<ApiResponse<QuestionBankItem>> {
    const response = await axiosInstance.put(
      `/admin/question-bank/${id}`,
      payload,
    );
    return response.data;
  }

  async deleteQuestionBankItem(id: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(`/admin/question-bank/${id}`);
    return response.data;
  }

  async bulkDeleteQuestionBankItems(
    ids: string[],
  ): Promise<ApiResponse<{ deleted: number }>> {
    const response = await axiosInstance.delete("/admin/question-bank/bulk", {
      data: { ids },
    });
    return response.data;
  }

  async bulkPublishQuestionBankItems(
    ids: string[],
  ): Promise<ApiResponse<{ published: number }>> {
    const response = await axiosInstance.put(
      "/admin/question-bank/bulk-publish",
      { ids },
    );
    return response.data;
  }

  async publishQuestionBankItem(
    id: string,
  ): Promise<ApiResponse<QuestionBankItem>> {
    const response = await axiosInstance.put(
      `/admin/question-bank/${id}/publish`,
    );
    return response.data;
  }

  async unpublishQuestionBankItem(
    id: string,
  ): Promise<ApiResponse<QuestionBankItem>> {
    const response = await axiosInstance.put(
      `/admin/question-bank/${id}/unpublish`,
    );
    return response.data;
  }

  async bulkUploadQuestionBank(
    file: File,
  ): Promise<ApiResponse<BulkUploadResult>> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await axiosInstance.post(
      "/admin/question-bank/bulk-upload",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  }

  // EMAIL CAMPAIGNS
  async createEmailCampaign(
    payload: CreateEmailCampaignPayload,
  ): Promise<ApiResponse<EmailCampaign>> {
    const response = await axiosInstance.post(
      "/admin/email-campaigns",
      payload,
    );
    return response.data;
  }

  async listEmailCampaigns(
    params: { page?: number; limit?: number; archived?: boolean } = {},
  ): Promise<
    ApiResponse<{ campaigns: EmailCampaign[]; pagination: Pagination }>
  > {
    const response = await axiosInstance.get("/admin/email-campaigns", {
      params,
    });
    return response.data;
  }

  async archiveEmailCampaign(
    id: string,
    archive: boolean,
  ): Promise<ApiResponse<EmailCampaign>> {
    const response = await axiosInstance.patch(
      `/admin/email-campaigns/${id}/archive`,
      { archive },
    );
    return response.data;
  }

  async getEmailCampaignById(id: string): Promise<ApiResponse<EmailCampaign>> {
    const response = await axiosInstance.get(`/admin/email-campaigns/${id}`);
    return response.data;
  }

  async processEmailCampaignCsv(
    id: string,
    csvFile: File,
  ): Promise<ApiResponse<EmailCampaign>> {
    const formData = new FormData();
    formData.append("csv", csvFile);
    const response = await axiosInstance.post(
      `/admin/email-campaigns/${id}/process`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  }

  async downloadTokenReport(id: string): Promise<void> {
    const response = await axiosInstance.get(
      `/admin/email-campaigns/${id}/token-report`,
      { responseType: "blob" },
    );
    const url = URL.createObjectURL(
      new Blob([response.data], { type: "text/csv" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `token-report-${id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async downloadEmailTemplate(): Promise<void> {
    const response = await axiosInstance.get(
      `/admin/email-campaigns/template`,
      { responseType: "blob" },
    );
    const url = URL.createObjectURL(
      new Blob([response.data], { type: "text/html" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "scoreboat-campaign-template.html";
    a.click();
    URL.revokeObjectURL(url);
  }

  // MOBILE CAMPAIGNS
  async createMobileCampaign(
    payload: CreateMobileCampaignPayload,
  ): Promise<ApiResponse<MobileCampaign>> {
    const response = await axiosInstance.post(
      "/admin/mobile-campaigns",
      payload,
    );
    return response.data;
  }

  async listMobileCampaigns(
    params: { page?: number; limit?: number; archived?: boolean } = {},
  ): Promise<
    ApiResponse<{ campaigns: MobileCampaign[]; pagination: Pagination }>
  > {
    const response = await axiosInstance.get("/admin/mobile-campaigns", {
      params,
    });
    return response.data;
  }

  async archiveMobileCampaign(
    id: string,
    archive: boolean,
  ): Promise<ApiResponse<MobileCampaign>> {
    const response = await axiosInstance.patch(
      `/admin/mobile-campaigns/${id}/archive`,
      { archive },
    );
    return response.data;
  }

  async getMobileCampaignById(
    id: string,
  ): Promise<ApiResponse<MobileCampaign>> {
    const response = await axiosInstance.get(`/admin/mobile-campaigns/${id}`);
    return response.data;
  }

  async processMobileCampaignCsv(
    id: string,
    csvFile: File,
  ): Promise<ApiResponse<MobileCampaign>> {
    const formData = new FormData();
    formData.append("csv", csvFile);
    const response = await axiosInstance.post(
      `/admin/mobile-campaigns/${id}/process`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  }

  async downloadMobileTokenReport(id: string): Promise<void> {
    const response = await axiosInstance.get(
      `/admin/mobile-campaigns/${id}/token-report`,
      { responseType: "blob" },
    );
    const url = URL.createObjectURL(
      new Blob([response.data], { type: "text/csv" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `token-report-${id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async downloadMobileTemplate(): Promise<void> {
    const response = await axiosInstance.get(
      `/admin/mobile-campaigns/template`,
      { responseType: "blob" },
    );
    const url = URL.createObjectURL(
      new Blob([response.data], { type: "text/html" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "scoreboat-mobile-campaign-template.html";
    a.click();
    URL.revokeObjectURL(url);
  }

  // COUPONS
  async createCoupon(payload: CreateCouponPayload): Promise<ApiResponse> {
    const response = await axiosInstance.post("/admin/coupons", payload);
    return response.data;
  }

  async getAllCoupons(
    params: GetCouponsParams,
  ): Promise<ApiResponse<{ coupons: Coupon[]; pagination: Pagination }>> {
    const queryString = buildQueryParams(params);
    const response = await axiosInstance.get(`/admin/coupons?${queryString}`);
    return response.data;
  }

  async deleteCoupon(id: string): Promise<ApiResponse> {
    const response = await axiosInstance.delete(`/admin/coupons/${id}`);
    return response.data;
  }

  async getCouponById(id: string): Promise<ApiResponse<Coupon>> {
    const response = await axiosInstance.get(`/admin/coupons/${id}`);
    return response.data;
  }

  async updateCoupon(
    id: string,
    payload: CreateCouponPayload,
  ): Promise<ApiResponse<Coupon>> {
    const response = await axiosInstance.put(`/admin/coupons/${id}`, payload);
    return response.data;
  }

  async toggleCouponStatus(id: string): Promise<ApiResponse> {
    const response = await axiosInstance.patch(
      `/admin/coupons/${id}/toggle-status`,
    );
    return response.data;
  }
}

export const apiService = new ApiService();

const buildQueryParams = (params: GetCouponsParams) => {
  const query = new URLSearchParams();

  if (params.search) query.append("search", params.search);

  if (params.isActive !== undefined) {
    query.append("isActive", String(params.isActive));
  }

  if (params.discountType) {
    query.append("discountType", params.discountType);
  }

  if (params.page) query.append("page", String(params.page));
  if (params.limit) query.append("limit", String(params.limit));

  if (params.sortBy) query.append("sortBy", params.sortBy);
  if (params.sortOrder) query.append("sortOrder", params.sortOrder);

  return query.toString();
};
