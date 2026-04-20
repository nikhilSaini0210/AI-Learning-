import api from './axiosInstance';
import { ApiResponse, Coupon, Course, Exam, Modes, Plans, Subject } from './interface';

export const onboardingApi = {
  getCourses: async () => {
    const r = await api.get<ApiResponse<Course[], never>>('/public/courses');
    return r;
  },

  getExams: async (params: {
    courseId: string;
    search?: string;
    limit?: number | undefined;
  }) => {
    const r = await api.get<ApiResponse<Exam[], never>>('/public/exams', {
      params,
    });
    return r;
  },

  getSubjects: async (params: { courseId?: string; examId?: string }) => {
    const r = await api.get<ApiResponse<Subject[], never>>('/public/subjects', {
      params,
    });
    return r;
  },

  getModes: async () => {
    const r = await api.get<ApiResponse<Modes[], never>>('/public/modes');
    return r;
  },

  getPlans: async () => {
    const r = await api.get<ApiResponse<Plans[], never>>('/public/plans');
    return r;
  },

  getAllCoupons: async () => {
    const r = await api.get<ApiResponse<Coupon[], never>>('/public/coupons');
    return r;
  },
};
