import { config } from "../config";
import type {
  AddCourse,
  AddExam,
  ApiResponse,
  RegisterData,
  User,
  UserInfo,
} from "../types";
import { axiosInstance } from "../utils/axios.config";
import { storageService } from "./storage.service";

class ApiService {
  async register(data: RegisterData): Promise<ApiResponse<{ user: User }>> {
    const response = await axiosInstance.post(
      config.api.authEndPts.register,
      data,
    );

    if (response.data.data?.accessToken && response.data.data?.sessionId) {
      storageService.saveTokenToStorage(
        response.data.data.accessToken,
        response.data.data.sessionId,
      );
    }

    return response.data;
  }

  async googleLogin(code: string): Promise<ApiResponse> {
    const response = await axiosInstance.post("/auth/google", {
      code,
      source: "web",
    });

    if (response.data.data?.accessToken && response.data.data?.sessionId) {
      storageService.saveTokenToStorage(
        response.data.data.accessToken,
        response.data.data.sessionId,
      );
    }

    return response.data;
  }

  async login(
    email: string,
    password: string,
  ): Promise<ApiResponse<{ accessToken: string; sessionId: string }>> {
    const response = await axiosInstance.post(config.api.authEndPts.login, {
      email,
      password,
    });

    if (response.data.data?.accessToken && response.data.data?.sessionId) {
      storageService.saveTokenToStorage(
        response.data.data.accessToken,
        response.data.data.sessionId,
      );
    }

    return response.data;
  }

  async loginWithOtp(email: string): Promise<ApiResponse> {
    const response = await axiosInstance.post("/auth/login-with-otp", {
      email,
    });

    return response.data;
  }

  async loginVerifyOtp(email: string, otp: string): Promise<ApiResponse> {
    const response = await axiosInstance.post("/auth/login-verify-otp", {
      email,
      otp,
    });
    if (response.data.data?.accessToken && response.data.data?.sessionId) {
      storageService.saveTokenToStorage(
        response.data.data.accessToken,
        response.data.data.sessionId,
      );
    }
    return response.data;
  }

  async loginResendOtp(email: string): Promise<ApiResponse> {
    const response = await axiosInstance.post("/auth/login-resend-otp", {
      email,
    });
    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await axiosInstance.post(config.api.authEndPts.logout);
    } finally {
      storageService.clearTokenFromStorage();
    }
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    const response = await axiosInstance.post(
      config.api.authEndPts.forgotPasswordOtp,
      { email },
    );
    return response.data;
  }

  async verifyOtp(email: string, otp: string): Promise<ApiResponse> {
    const response = await axiosInstance.post(config.api.authEndPts.verifyOtp, {
      email,
      otp,
    });
    return response.data;
  }

  async resetPassword(
    email: string,
    newPassword: string,
  ): Promise<ApiResponse> {
    const response = await axiosInstance.post(
      config.api.authEndPts.resetPassword,
      {
        email,
        newPassword,
      },
    );
    return response.data;
  }

  async resendOtp(email: string): Promise<ApiResponse> {
    const response = await axiosInstance.post(config.api.authEndPts.resendOtp, {
      email,
    });
    return response.data;
  }

  async verifyEmail(token: string): Promise<ApiResponse> {
    const response = await axiosInstance.post("/auth/verify-email", {
      token,
    });

    if (response.data.data?.accessToken && response.data.data?.sessionId) {
      storageService.saveTokenToStorage(
        response.data.data.accessToken,
        response.data.data.sessionId,
      );
    }

    return response.data;
  }

  async resendVerificationEmail(email: string): Promise<ApiResponse> {
    const response = await axiosInstance.post(
      config.api.authEndPts.resendVerifyEmail,
      {
        email,
      },
    );
    return response.data;
  }

  async requestPromoMagicLink(email: string): Promise<ApiResponse> {
    const response = await axiosInstance.post(
      "/auth/promo/request-magic-link",
      { email },
    );
    return response.data;
  }

  // Campaign-based promo: claim campaign with email (creates/upserts user and logs in)
  async claimCampaign(campaignId: string, email: string): Promise<ApiResponse> {
    const response = await axiosInstance.post(`/promo/claim`, {
      campaignId,
      email,
    });
    if (response.data.data?.accessToken && response.data.data?.sessionId) {
      storageService.saveTokenToStorage(
        response.data.data.accessToken,
        response.data.data.sessionId,
      );
    }
    return response.data;
  }

  // Attach campaign to currently logged-in user
  async attachCampaign(campaignId: string): Promise<ApiResponse> {
    const response = await axiosInstance.post(`/promo/attach`, { campaignId });
    return response.data;
  }

  async getMe(): Promise<ApiResponse<UserInfo>> {
    const response = await axiosInstance.get(config.api.userEndPts.me);
    return response.data;
  }

  async changePassword(
    newPassword: string,
    confirmNewPassword: string,
  ): Promise<ApiResponse> {
    const response = await axiosInstance.post(
      config.api.userEndPts.changePassword,
      {
        newPassword,
        confirmNewPassword,
      },
    );
    return response.data;
  }

  async addCourseAndExam(
    course: AddCourse,
    exam: AddExam,
  ): Promise<ApiResponse> {
    const response = await axiosInstance.post("/user/add-course-exam", {
      course,
      exam,
    });
    return response.data;
  }

  async campaignMagicLogin(token: string): Promise<ApiResponse> {
    const response = await axiosInstance.post("/auth/campaign/magic-login", {
      token,
    });
    if (response.data.data?.accessToken && response.data.data?.sessionId) {
      storageService.saveTokenToStorage(
        response.data.data.accessToken,
        response.data.data.sessionId,
      );
    }
    return response.data;
  }
}

export const apiService = new ApiService();
