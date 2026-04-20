import api from './axiosInstance';
import {
  ApiResponse,
  CouponPayload,
  ValidateCouponResponse,
} from './interface';

export const couponApi = {
  validate: async (d: CouponPayload) => {
    const r = await api.post<ApiResponse<ValidateCouponResponse>>(
      '/coupon/validate',
      d,
    );
    return r;
  },

  getUserCoupons: async (planId: string) => {
    const r = await api.get<ApiResponse>('/coupon/validate', {
      params: { planId },
    });
    return r;
  },
};
