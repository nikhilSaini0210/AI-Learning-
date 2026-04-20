import type { ApiResponse } from "../types";
import type {
  CreateOrderRequest,
  CreateOrderResponse,
  Payment,
  RetryPaymentResponse,
  VerifyPaymentResponse,
} from "../types/payment.types";
import { axiosInstance } from "../utils/axios.config";

class PaymentService {
  async createOrder({
    planType,
    email,
    mobile,
    promoCode,
  }: CreateOrderRequest): Promise<ApiResponse<CreateOrderResponse>> {
    const response = await axiosInstance.post("/payment/create-order", {
      planType,
      email,
      mobile,
      promoCode,
    });
    return response.data;
  }

  async verifyPayment(
    razorpay_order_id: string,
    razorpay_payment_id: string,
    razorpay_signature: string,
    paymentId: string,
  ): Promise<VerifyPaymentResponse> {
    const response = await axiosInstance.post<VerifyPaymentResponse>(
      "/payment/verify",
      {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        paymentId,
      },
    );
    return response.data;
  }

  async handleFailure(paymentId: string, error: any): Promise<void> {
    const response = await axiosInstance.post("/payment/failure", {
      paymentId,
      error,
    });
    return response.data;
  }

  async cancelPayment(paymentId: string): Promise<void> {
    const response = await axiosInstance.post("/payment/cancel", { paymentId });
    return response.data;
  }

  async getPaymentStatus(paymentId: string): Promise<Payment> {
    const response = await axiosInstance.get<{
      success: boolean;
      data: Payment;
    }>(`/payment/${paymentId}/status`);
    return response.data.data;
  }

  async getUserPayments(
    status?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ payments: Payment[]; pagination: any }> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status && { status }),
    });

    const response = await axiosInstance.get<{ success: boolean; data: any }>(
      `/payment/user/payments?${params}`,
    );
    return response.data.data;
  }

  async retryPayment(paymentId: string): Promise<RetryPaymentResponse> {
    const response = await axiosInstance.post<RetryPaymentResponse>(
      "/payment/retry",
      {
        paymentId,
      },
    );
    return response.data;
  }

  async downloadInvoiceReciept(paymentId: string) {
    const response = await axiosInstance.get(
      `/payment/${paymentId}/invoice/download`,
      {
        responseType: "blob", // ⭐ REQUIRED
      },
    );

    const blob = new Blob([response.data], {
      type: "application/pdf",
    });

    const blobUrl = window.URL.createObjectURL(blob);

    const newTab = window.open(blobUrl, "_blank");

    if (!newTab) {
      alert("Please allow popups to view invoice.");
      return;
    }

    const disposition = response.headers["content-disposition"];

    let fileName: string | undefined;

    if (disposition) {
      const match = disposition.match(/filename="?([^"]+)"?/);
      if (match?.[1]) {
        fileName = match[1];
      }
    }

    if (fileName) {
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    setTimeout(() => {
      window.URL.revokeObjectURL(blobUrl);
    }, 60000);
  }
}

export const paymentService = new PaymentService();
