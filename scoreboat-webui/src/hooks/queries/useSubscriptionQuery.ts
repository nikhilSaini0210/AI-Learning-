import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../../utils/axios.config";

export const useSubscriptionQuery = (enabled = true) =>
  useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      const response = await axiosInstance.get("/payment/user/payments", {
        params: { limit: 1, status: "COMPLETED" },
      });
      return response.data;
    },
    staleTime: 2 * 60 * 1000, // 2 min
    enabled,
  });
