import type {
  ApiResponse,
  Coupon,
  PublicCatalogItem,
  PublicPricingPlan,
  PublicSearchParams,
} from "../types";
import { axiosInstance } from "../utils/axios.config";

class PublicService {
  async getActiveCourses(
    params: PublicSearchParams = {},
  ): Promise<ApiResponse<PublicCatalogItem[]>> {
    const repsonse = await axiosInstance.get(`/public/courses`, {
      params: params,
    });

    return repsonse.data;
  }

  async getActiveExams(
    params: PublicSearchParams = {},
  ): Promise<ApiResponse<PublicCatalogItem[]>> {
    const repsonse = await axiosInstance.get(`/public/exams`, {
      params: params,
    });

    return repsonse.data;
  }

  async getActiveSubjects(
    params: PublicSearchParams = {},
  ): Promise<ApiResponse<PublicCatalogItem[]>> {
    const repsonse = await axiosInstance.get(`/public/subjects`, {
      params: params,
    });

    return repsonse.data;
  }

  async getActiveModes(
    params: PublicSearchParams = {},
  ): Promise<ApiResponse<PublicCatalogItem[]>> {
    const repsonse = await axiosInstance.get(`/public/modes`, {
      params: params,
    });

    return repsonse.data;
  }

  async getActivePlans(
    params: PublicSearchParams = {},
  ): Promise<ApiResponse<PublicPricingPlan[]>> {
    const repsonse = await axiosInstance.get(`/public/plans`, {
      params: params,
    });

    return repsonse.data;
  }

  async getActiveCoupons(): Promise<ApiResponse<Coupon[]>> {
    const repsonse = await axiosInstance.get(`/public/coupons`);

    return repsonse.data;
  }
}

export const publicService = new PublicService();
