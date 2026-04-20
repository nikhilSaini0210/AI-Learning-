import type { ApiResponse } from "../types";
import {
  type MobileRegisterData,
  type MobileLoginRequestData,
  type MobileLoginVerifyData,
  type MobileVerificationRequestData,
  // type MobileLoginResponse,
  // type MobileOtpResponse,
  // type MobileVerificationResponse,
} from "../types/mobileAuth.types";
import { axiosInstance } from "../utils/axios.config";
import { storageService } from "./storage.service";

export const mobileAuthService = {
  registerWithMobile: async (
    data: MobileRegisterData,
  ): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/auth/mobile/register`, {
      ...data,
      mobileCountryCode: data.mobileCountryCode || "+91",
    });
    return response.data;
  },

  requestLoginOtp: async (
    data: MobileLoginRequestData,
  ): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/auth/mobile/request-otp`, {
      ...data,
      mobileCountryCode: data.mobileCountryCode || "+91",
    });
    return response.data;
  },

  verifyLoginOtp: async (data: MobileLoginVerifyData): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/auth/mobile/verify-otp`, {
      ...data,
      mobileCountryCode: data.mobileCountryCode || "+91",
    });

    if (response.data.data?.accessToken && response.data.data?.sessionId) {
      storageService.saveTokenToStorage(
        response.data.data.accessToken,
        response.data.data.sessionId,
      );
    }

    return response.data;
  },

  resendLoginOtp: async (
    data: MobileLoginRequestData,
  ): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/auth/mobile/resend-otp`, {
      ...data,
      mobileCountryCode: data.mobileCountryCode || "+91",
    });
    return response.data;
  },

  // /**
  //  * Request mobile verification OTP for existing user
  //  */
  // requestVerificationOtp: async (
  //   data: MobileVerificationRequestData,
  // ): Promise<MobileOtpResponse> => {
  //   const response = await axios.post(
  //     `${BASE_URL}/user/mobile/request-verification`,
  //     {
  //       ...data,
  //       mobileCountryCode: data.mobileCountryCode || "+91",
  //     },
  //   );
  //   return response.data;
  // },

  // /**
  //  * Verify mobile number for existing user
  //  */
  // verifyMobile: async (
  //   data: MobileVerifyOtpData,
  // ): Promise<MobileVerificationResponse> => {
  //   const response = await axios.post(`${BASE_URL}/user/mobile/verify`, data);
  //   return response.data;
  // },

  addEmail: async (email: string): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/user/add-email`, {
      email,
    });
    return response.data;
  },

  verifyEmail: async (otp: string): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/user/verify-email`, { otp });
    return response.data;
  },

  resendEmailOtp: async (email: string): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/user/resend-email-otp`, {
      email,
    });
    return response.data;
  },

  addMobile: async (
    data: MobileVerificationRequestData,
  ): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/user/add-mobile`, {
      ...data,
      mobileCountryCode: data.mobileCountryCode || "+91",
    });
    return response.data;
  },

  verifyMobile: async (otp: string): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/user/verify-mobile`, { otp });
    return response.data;
  },

  resendMobileOtp: async (
    data: MobileVerificationRequestData,
  ): Promise<ApiResponse> => {
    const response = await axiosInstance.post(`/user/resend-mobile-otp`, {
      ...data,
      mobileCountryCode: data.mobileCountryCode || "+91",
    });
    return response.data;
  },
};

export default mobileAuthService;
