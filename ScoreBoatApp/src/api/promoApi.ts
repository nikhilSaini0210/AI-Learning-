import api from './axiosInstance';
import { ApiResponse, PageParams } from './interface';

export const promoApi = {
  getPromos: (p?: PageParams) => api.get<ApiResponse>('/promo', { params: p }),
};
