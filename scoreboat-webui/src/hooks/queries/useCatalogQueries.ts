import { useQuery } from "@tanstack/react-query";
import { publicService } from "../../services/public.service";
import type { PublicSearchParams } from "../../types";

export const CATALOG_KEYS = {
  courses: (params?: PublicSearchParams) => ["courses", params] as const,
  exams: (params?: PublicSearchParams) => ["exams", params] as const,
  subjects: (params?: PublicSearchParams) => ["subjects", params] as const,
  plans: () => ["plans"] as const,
};

export const useCoursesQuery = (params?: PublicSearchParams) =>
  useQuery({
    queryKey: CATALOG_KEYS.courses(params),
    queryFn: () => publicService.getActiveCourses(params),
    staleTime: 5 * 60 * 1000, // 5 min — matches backend cache TTL
  });

export const useExamsQuery = (params?: PublicSearchParams) =>
  useQuery({
    queryKey: CATALOG_KEYS.exams(params),
    queryFn: () => publicService.getActiveExams(params),
    staleTime: 5 * 60 * 1000,
    enabled: !!params?.courseId,
  });

export const useSubjectsQuery = (params?: PublicSearchParams) =>
  useQuery({
    queryKey: CATALOG_KEYS.subjects(params),
    queryFn: () => publicService.getActiveSubjects(params),
    staleTime: 5 * 60 * 1000,
    enabled: !!params?.examId,
  });

export const usePlansQuery = () =>
  useQuery({
    queryKey: CATALOG_KEYS.plans(),
    queryFn: () => publicService.getActivePlans(),
    staleTime: 10 * 60 * 1000, // 10 min
  });
