import api from './axiosInstance';
import {
  ApiResponse,
  CreateOrderPayload,
  PayStatusPayload,
  RetryPayPayload,
  VerifyPayPayload,
} from './interface';

export const paymentApi = {
  createOrder: async (d: CreateOrderPayload) => {
    const r = await api.post<ApiResponse>('/payment/create-order', d);
    return r;
  },

  verifyPayment: async (d: VerifyPayPayload) => {
    const r = await api.post<ApiResponse>('/payment/verify', d);
    return r;
  },

  handleFailure: async (d: PayStatusPayload) => {
    const r = await api.post<ApiResponse>('/payment/failure', d);
    return r;
  },

  cancelPayment: async (d: PayStatusPayload) => {
    const r = await api.post<ApiResponse>('/payment/cancel', d);
    return r;
  },

  getPaymentStatus: async (id: string) => {
    const r = await api.get<ApiResponse>(`/payment/${id}/status`);
    return r;
  },

  getUserPayments: async () => {
    const r = await api.get<ApiResponse>('/payment/user/payments');
    return r;
  },

  downloadInvoice: async (id: string) => {
    const r = await api.get<Blob>(`/payment/${id}/invoice/download`, {
      responseType: 'blob',
    });
    return r;
  },

  resendInvoice: async (id: string) => {
    const r = await api.post<ApiResponse>(`/payment/${id}/invoice/resend`);
    return r;
  },

  retryPayment: async (d: RetryPayPayload) => {
    const r = await api.post<ApiResponse>('/payment/retry', d);
    return r;
  },

  getRetryHistory: async () => {
    const r = await api.get<ApiResponse>('/payment/retry/history');
    return r;
  },
};
