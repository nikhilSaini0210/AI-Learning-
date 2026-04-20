import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type FC,
} from "react";
import {
  type AddCourse,
  type AddExam,
  type AuthContextType,
  type ProviderProps,
  type RegisterData,
  type UserInfo,
} from "../types";
import { config } from "../config";
import { apiService } from "../services/api.service";
import { storageService } from "../services/storage.service";
import type { ApiResponse } from "../admin/types";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: FC<ProviderProps> = ({ children }) => {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const getMe = useCallback(async () => {
    const response = await apiService.getMe();
    if (response.data) {
      setUserInfo(response.data);
    } else {
      setUserInfo(null);
    }
  }, []);

  const initializeAuth = useCallback(async () => {
    try {
      const token = storageService.getItemFromStorage(
        config.storageKeys.accessToken,
      );
      if (token) {
        await getMe();
      }
    } catch (error) {
      console.error("Failed to initialize auth:", error);
      storageService.clearTokenFromStorage();
    } finally {
      setIsLoading(false);
    }
  }, [getMe]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  const login = async (
    email: string,
    password: string,
  ): Promise<ApiResponse> => {
    return await apiService.login(email, password);
  };

  const loginWithOtp = async (email: string) => {
    await apiService.loginWithOtp(email);
  };

  const loginVerifyOtp = async (email: string, otp: string) => {
    await apiService.loginVerifyOtp(email, otp);
  };

  const loginResendOtp = async (email: string) => {
    await apiService.loginResendOtp(email);
  };

  const register = async (data: RegisterData) => {
    await apiService.register(data);
  };

  const googleLogin = async (code: string) => {
    await apiService.googleLogin(code);
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      storageService.clearTokenFromStorage();
      storageService.removeItemFromStorage("ai_flashcards");
      storageService.removeItemFromStorage("ai_questions");
      setUserInfo(null);
    }
  };

  const forgotPassword = async (email: string) => {
    await apiService.forgotPassword(email);
  };

  const verifyOtp = async (email: string, otp: string) => {
    await apiService.verifyOtp(email, otp);
  };

  const resetPassword = async (email: string, newPassword: string) => {
    await apiService.resetPassword(email, newPassword);
  };

  const resendOtp = async (email: string) => {
    await apiService.resendOtp(email);
  };

  const resendVerificationEmail = async (email: string) => {
    await apiService.resendVerificationEmail(email);
  };

  const verifyEmail = useCallback(async (token: string) => {
    await apiService.verifyEmail(token);
  }, []);

  const changePassword = async (
    newPassword: string,
    confirmNewPassword: string,
  ) => {
    await apiService.changePassword(newPassword, confirmNewPassword);
  };

  const addCourseAndExam = async (
    course: AddCourse,
    exam: AddExam,
  ): Promise<ApiResponse> => {
    return await apiService.addCourseAndExam(course, exam);
  };

  const hasRole = useCallback(
    (role: string) => !!userInfo?.user?.roles.includes(role),
    [userInfo],
  );

  const value: AuthContextType = {
    userInfo,
    isAuthenticated: !!userInfo?.user,
    isLoading,
    login,
    loginWithOtp,
    loginVerifyOtp,
    loginResendOtp,
    register,
    googleLogin,
    logout,
    forgotPassword,
    verifyOtp,
    resetPassword,
    resendOtp,
    resendVerificationEmail,
    verifyEmail,
    changePassword,
    addCourseAndExam,
    getMe,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
