import type {
  ApiResponse,
  CouponPayload,
  ValidateCouponResponse,
} from "../types";
import { axiosInstance } from "../utils/axios.config";

class CouponService {
  async validate(
    data: CouponPayload,
  ): Promise<ApiResponse<ValidateCouponResponse>> {
    const response = await axiosInstance.post("/coupon/validate", data);

    return response.data;
  }
}

export const couponService = new CouponService();
