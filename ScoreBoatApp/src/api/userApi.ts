import { useAuthStore } from '../store';
import api from './axiosInstance';
import {
  AddCourseExamPayload,
  ApiResponse,
  AuthUserResponse,
  MobileOtpPayload,
} from './interface';

const auth = () => useAuthStore.getState();

const appendUnique = (arr: any[], item: any, key: string) =>
  arr.some(i => i[key] === item[key]) ? arr : [...arr, item];

export const userApi = {
  getProfile: async () => {
    const res = await api.get<ApiResponse<AuthUserResponse, never>>('/user/me');
    if (res.data.data) {
      auth().setUser(res.data.data.user);
      auth().setSubscription(res.data.data.subscription);
    }
    return res;
  },

  addCourseAndExam: async (payload: AddCourseExamPayload) => {
    const r = await api.post<ApiResponse>('/user/add-course-exam', payload);
    if (r.data.success) {
      auth().updateUser({
        course: payload.course,
        exam: payload.exam,
        exams: appendUnique(auth().user?.exams ?? [], payload.exam, 'examId'),
      });
      await userApi.getProfile();
    }
    return r;
  },

  addMobile: async (
    payload: Pick<MobileOtpPayload, 'mobile' | 'mobileCountryCode'>,
  ) => {
    const r = await api.post<ApiResponse>('/user/add-mobile', payload);
    return r;
  },

  resendMobileOtp: async (
    payload: Pick<MobileOtpPayload, 'mobile' | 'mobileCountryCode'>,
  ) => {
    const r = await api.post<ApiResponse>('/user/resend-mobile-otp', payload);
    return r;
  },

  verifyMobileOtp: async (payload: MobileOtpPayload) => {
    const r = await api.post<ApiResponse>('/user/verify-mobile', payload);
    return r;
  },

  addEmail: async (email: string) => {
    const r = await api.post<ApiResponse>('/user/add-email', { email });
    return r;
  },

  resendEmailOtp: async (email: string) => {
    const r = await api.post<ApiResponse>('/user/resend-email-otp', { email });
    return r;
  },

  verifyEmailOtp: async (otp: string) => {
    const r = await api.post<ApiResponse>('/user/verify-email', { otp });
    return r;
  },
};

// email: 'nikhilsaini0210@gmail.com';
// otp: '727149';
// http://localhost:4000/api/v1/user/add-email
// http://localhost:4000/api/v1/user/verify-email
// http://localhost:4000/api/v1/user/resend-email-otp
