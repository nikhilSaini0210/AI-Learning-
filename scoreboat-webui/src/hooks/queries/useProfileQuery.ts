import { useQuery } from "@tanstack/react-query";
import { apiService } from "../../services/api.service";

export const useProfileQuery = (enabled = true) =>
  useQuery({
    queryKey: ["profile"],
    queryFn: () => apiService.getMe(),
    staleTime: 60 * 1000, // 1 min
    enabled,
  });
