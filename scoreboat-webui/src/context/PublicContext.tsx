import { createContext, useCallback, useState, type FC } from "react";
import type {
  Message,
  ProviderProps,
  PublicContextType,
  PublicCatalogItem,
  PublicSearchParams,
  PublicPricingPlan,
} from "../types";
import { publicService } from "../services/public.service";
import { ApiError } from "../utils/ApiError";

const PublicContext = createContext<PublicContextType | undefined>(undefined);

export const PublicProvider: FC<ProviderProps> = ({ children }) => {
  const [publicLoading, setPublicLoading] = useState(true);
  const [publicMessage, setPublicMessage] = useState<Message | null>(null);
  const [publicCourses, setPublicCourses] = useState<PublicCatalogItem[]>([]);
  const [publicExams, setPublicExams] = useState<PublicCatalogItem[]>([]);
  const [publicSubjects, setPublicSubjects] = useState<PublicCatalogItem[]>([]);
  const [publicModes, setPublicModes] = useState<PublicCatalogItem[]>([]);

  const [publicPlans, setPublicPlans] = useState<PublicPricingPlan[]>([]);

  const getActiveCourses = useCallback(async (params?: PublicSearchParams) => {
    setPublicLoading(true);
    setPublicMessage(null);
    setPublicCourses([]);
    try {
      const response = await publicService.getActiveCourses(params);

      if (response.success && response.data) {
        setPublicCourses(response.data);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setPublicMessage({
          type: "error",
          text: error.message || "Failed to get courses",
        });
      } else {
        setPublicMessage({ type: "error", text: "Failed to get courses" });
      }
    } finally {
      setPublicLoading(false);
    }
  }, []);

  const getActiveExams = useCallback(async (params?: PublicSearchParams) => {
    setPublicLoading(true);
    setPublicMessage(null);
    setPublicExams([]);
    try {
      const response = await publicService.getActiveExams(params);

      if (response.success && response.data) {
        setPublicExams(response.data);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setPublicMessage({
          type: "error",
          text: error.message || "Failed to get exams",
        });
      } else {
        setPublicMessage({ type: "error", text: "Failed to get exams" });
      }
    } finally {
      setPublicLoading(false);
    }
  }, []);

  const getActiveSubjects = useCallback(async (params?: PublicSearchParams) => {
    setPublicLoading(true);
    setPublicMessage(null);
    setPublicSubjects([]);
    try {
      const response = await publicService.getActiveSubjects(params);

      if (response.success && response.data) {
        setPublicSubjects(response.data);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setPublicMessage({
          type: "error",
          text: error.message || "Failed to get subjects",
        });
      } else {
        setPublicMessage({ type: "error", text: "Failed to get subjects" });
      }
    } finally {
      setPublicLoading(false);
    }
  }, []);

  const getActiveModes = useCallback(async (params?: PublicSearchParams) => {
    setPublicLoading(true);
    setPublicMessage(null);
    setPublicModes([]);
    try {
      const response = await publicService.getActiveModes(params);

      if (response.success && response.data) {
        setPublicModes(response.data);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setPublicMessage({
          type: "error",
          text: error.message || "Failed to get modes",
        });
      } else {
        setPublicMessage({ type: "error", text: "Failed to get modes" });
      }
    } finally {
      setPublicLoading(false);
    }
  }, []);

  const getActivePlans = useCallback(async (params?: PublicSearchParams) => {
    setPublicLoading(true);
    setPublicMessage(null);
    setPublicPlans([]);
    try {
      const response = await publicService.getActivePlans(params);
      if (response.success && response.data) {
        setPublicPlans(response.data);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setPublicMessage({
          type: "error",
          text: error.message || "Failed to get plans",
        });
      } else {
        setPublicMessage({ type: "error", text: "Failed to get plans" });
      }
    } finally {
      setPublicLoading(false);
    }
  }, []);

  const value = {
    publicLoading,
    publicMessage,
    publicCourses,
    publicExams,
    publicSubjects,
    publicModes,
    publicPlans,

    getActiveCourses,
    getActiveExams,
    getActiveSubjects,
    getActiveModes,
    getActivePlans,
  };

  return (
    <PublicContext.Provider value={value}>{children}</PublicContext.Provider>
  );
};

export default PublicContext;
