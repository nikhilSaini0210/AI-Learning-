import { createContext, useCallback, useState, type FC } from "react";
import {
  type SubDetails,
  type AdminContextType,
  type Course,
  type CreateCoursePayload,
  type CreateExamPayload,
  type CreateModePayload,
  type CreateSubjectPayload,
  type CreateUserPayload,
  type DashboardStats,
  type Exam,
  type Filters,
  type GetArgs,
  type Message,
  type Mode,
  type Pagination,
  type PaymentDetails,
  type PaymentFilters,
  type ProviderProps,
  type Subject,
  type SubscriptionDetails,
  type SubscriptionFilters,
  type UpdatePayload,
  type User,
  type UserPaymentsDetails,
  type CreateSubscriptionPayload,
  type GetSeacrhParams,
  type UpdateUserPayload,
  type ApiResponse,
  type IPlan,
  type CreatePlanPayload,
  type GetCouponsParams,
  type Coupon,
} from "../types";
import { apiService } from "../apiservice/api.service";
import { ApiError } from "../../utils/ApiError";
import toast from "react-hot-toast";

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: FC<ProviderProps> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<Message | null>(null);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(
    null,
  );
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [course, setCourse] = useState<Course | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [exam, setExam] = useState<Exam | null>(null);
  const [courseFilters, setCourseFilters] = useState<Filters[]>([]);
  const [examFilters, setExamFilters] = useState<Filters[]>([]);
  const [filterLoading, setFilterLoading] = useState(true);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [modes, setModes] = useState<Mode[]>([]);
  const [mode, setMode] = useState<Mode | null>(null);
  const [paymentsDetails, setPaymentsDetails] = useState<PaymentDetails[]>([]);
  const [paymentDetail, setPaymentDetail] = useState<PaymentDetails | null>(
    null,
  );
  const [userPayments, setUserPayments] = useState<UserPaymentsDetails | null>(
    null,
  );
  const [subscriptionsDetails, setSubscriptionsDetails] = useState<
    SubscriptionDetails[]
  >([]);
  const [subDetails, setSubDetails] = useState<SubDetails | null>(null);
  const [iPlans, setIPlans] = useState<IPlan[]>([]);
  const [iPlan] = useState<IPlan | null>(null);
  const [campaigns, setCampaigns] = useState<unknown[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);

  const getDashboardStats = useCallback(async (args?: GetArgs) => {
    const loader = args?.loader ?? false;
    if (loader) {
      setLoading(true);
    }
    setMessage(null);
    try {
      const response = await apiService.getDashboardStats();
      if (response.success && response.data) {
        setDashboardStats(response.data);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch dashboard stats. Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // USERS--------------->
  const getAllUsers = useCallback(
    async (args?: GetArgs, arg2?: GetSeacrhParams) => {
      const loader = args?.loader ?? false;
      if (loader) {
        setLoading(true);
      }
      setPagination(null);
      setMessage(null);
      setUsers([]);
      try {
        const response = await apiService.getAllUsers(arg2);
        if (response.success && response.data?.users) {
          setUsers(response.data.users);
          setPagination(response.data?.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message,
          });
        } else {
          setMessage({
            type: "error",
            text: "Unable to fetch users. Please try again later.",
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const createUser = async (payload: CreateUserPayload) => {
    await apiService.createUser(payload);
  };

  const updateUser = async (id: string, payload: UpdateUserPayload) => {
    await apiService.updateUser(id, payload);
  };

  const getUserById = useCallback(async (id: string) => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await apiService.getUserById(id);
      if (response.success && response.data) {
        setUser(response.data);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch user. Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteUser = async (id: string) => {
    await apiService.deleteUser(id);
  };

  const blockUserTemporarily = async (
    userId: string,
    days: number,
    reason?: string,
  ): Promise<ApiResponse> => {
    return await apiService.blockUserTemporarily(userId, days, reason);
  };

  const unblockUserTemporarily = async (
    userId: string,
  ): Promise<ApiResponse> => {
    return await apiService.unblockUserTemporarily(userId);
  };

  const blockUserPermanently = async (
    userId: string,
    reason?: string,
  ): Promise<ApiResponse> => {
    return await apiService.blockUserPermanently(userId, reason);
  };

  const unblockUserPermanently = async (
    userId: string,
  ): Promise<ApiResponse> => {
    return await apiService.unblockUserPermanently(userId);
  };

  // COURSES-------------->
  const getAllCourses = useCallback(
    async (args?: GetArgs, arg2?: GetSeacrhParams) => {
      const loader = args?.loader ?? false;
      if (loader) {
        setLoading(true);
      }
      setPagination(null);
      setMessage(null);
      setCourses([]);
      try {
        const response = await apiService.getAllCourses(arg2);
        if (response.success && response.data?.courses) {
          setCourses(response.data.courses);
          setPagination(response.data.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message,
          });
        } else {
          setMessage({
            type: "error",
            text: "Unable to fetch courses. Please try again later.",
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const createCourse = async (payload: CreateCoursePayload) => {
    await apiService.createCourse(payload);
  };

  const updateCourse = async (id: string, payload: UpdatePayload) => {
    await apiService.updateCourse(id, payload);
  };

  const getCourseById = useCallback(async (id: string) => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await apiService.getCourseById(id);
      if (response.success && response.data) {
        setCourse(response.data);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch course. Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteCourse = async (id: string) => {
    await apiService.deleteCourse(id);
  };

  const getCouseFilters = useCallback(async () => {
    setFilterLoading(true);
    setMessage(null);
    try {
      const response = await apiService.getCouseFilters();
      if (response.success && response.data) {
        setCourseFilters(response.data);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch course filters. Please try again later.",
        });
      }
    } finally {
      setFilterLoading(false);
    }
  }, []);

  // EXAMS-------------->
  const getAllExams = useCallback(
    async (args?: GetArgs, args2?: GetSeacrhParams) => {
      const loader = args?.loader ?? false;
      if (loader) {
        setLoading(true);
      }
      setMessage(null);
      setExams([]);
      setPagination(null);
      try {
        const response = await apiService.getAllExams(args2);
        if (response.success && response.data?.exams) {
          setExams(response.data.exams);
          setPagination(response.data.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message,
          });
        } else {
          setMessage({
            type: "error",
            text: "Unable to fetch exams. Please try again later.",
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const createExam = async (payload: CreateExamPayload) => {
    await apiService.createExam(payload);
  };

  const updateExam = async (id: string, payload: UpdatePayload) => {
    await apiService.updateExam(id, payload);
  };

  const deleteExam = async (id: string) => {
    await apiService.deleteExam(id);
  };

  const getExamById = useCallback(async (id: string) => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await apiService.getExamById(id);
      if (response.success && response.data) {
        setExam(response.data);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch Exam. Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const getExamFilters = useCallback(async () => {
    setFilterLoading(true);
    setMessage(null);
    try {
      const response = await apiService.getExamFilters();
      if (response.success && response.data) {
        if (response.data.examFilters) {
          setExamFilters(response.data.examFilters);
        }
        if (response.data.courseFilters) {
          setCourseFilters(response.data.courseFilters);
        }
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch exam filters. Please try again later.",
        });
      }
    } finally {
      setFilterLoading(false);
    }
  }, []);

  // SUBJECTS-------------->
  const getAllSubjects = useCallback(
    async (args?: GetArgs, args2?: GetSeacrhParams) => {
      const loader = args?.loader ?? false;
      if (loader) {
        setLoading(true);
      }
      setMessage(null);
      setPagination(null);
      setSubjects([]);
      try {
        const response = await apiService.getAllSubjects(args2);
        if (response.success && response.data?.subjects) {
          setSubjects(response.data.subjects);
          setPagination(response.data.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message,
          });
        } else {
          setMessage({
            type: "error",
            text: "Unable to fetch subjects. Please try again later.",
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const createSubject = async (payload: CreateSubjectPayload) => {
    await apiService.createSubject(payload);
  };

  const updateSubject = async (id: string, payload: UpdatePayload) => {
    await apiService.updateSubject(id, payload);
  };

  const deleteSubject = async (id: string) => {
    await apiService.deleteSubject(id);
  };

  const getSubjectById = useCallback(async (id: string) => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await apiService.getSubjectById(id);
      if (response.success && response.data) {
        setSubject(response.data);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch Subject. Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // MODES-------------->
  const getAllModes = useCallback(
    async (args?: GetArgs, args2?: GetSeacrhParams) => {
      const loader = args?.loader ?? false;
      if (loader) {
        setLoading(true);
      }
      setMessage(null);
      setPagination(null);
      setModes([]);
      try {
        const response = await apiService.getAllModes(args2);
        if (response.success && response.data?.modes) {
          setModes(response.data.modes);
          setPagination(response.data.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message,
          });
        } else {
          setMessage({
            type: "error",
            text: "Unable to fetch modes. Please try again later.",
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const createMode = async (payload: CreateModePayload) => {
    await apiService.createMode(payload);
  };

  const updateMode = async (id: string, payload: UpdatePayload) => {
    await apiService.updateMode(id, payload);
  };

  const deleteMode = async (id: string) => {
    await apiService.deleteMode(id);
  };

  const getModeById = useCallback(async (id: string) => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await apiService.getModeById(id);
      if (response.success && response.data) {
        setMode(response.data);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch Mode. Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // PAYMENTS -------------------->
  const getAllPayments = useCallback(
    async (args?: GetArgs, filters?: PaymentFilters) => {
      const loader = args?.loader ?? false;
      if (loader) {
        setLoading(true);
      }
      setPagination(null);
      setMessage(null);
      try {
        const response = await apiService.getAllPayments(filters);
        if (response.success && response.data?.payments) {
          setPaymentsDetails(response.data.payments);
          setPagination(response.data?.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message,
          });
        } else {
          setMessage({
            type: "error",
            text: "Unable to fetch payments. Please try again later.",
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const getPaymentDetails = useCallback(async (paymentId: string) => {
    setLoading(true);
    setMessage(null);
    setPaymentDetail(null);
    try {
      const response = await apiService.getPaymentDetails(paymentId);
      if (response.success && response.data?.payment) {
        setPaymentDetail(response.data.payment);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch payment details. Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const getUserPaymentHistory = useCallback(async (userId: string) => {
    setLoading(true);
    setMessage(null);
    setUserPayments(null);
    try {
      const response = await apiService.getUserPaymentHistory(userId);
      if (response.success && response.data) {
        setUserPayments(response.data);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch user payment details. Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const exportPayments = async (filters: PaymentFilters) => {
    return await apiService.exportPayments(filters);
  };

  // SUBSCRIPTIONS--------------->
  const createSubscription = async (payload: CreateSubscriptionPayload) => {
    await apiService.createSubscription(payload);
  };

  const getAllSubscriptions = useCallback(
    async (args?: GetArgs, filters?: SubscriptionFilters) => {
      const loader = args?.loader ?? false;
      if (loader) {
        setLoading(true);
      }
      setPagination(null);
      setMessage(null);
      try {
        const response = await apiService.getAllSubscriptions(filters);
        if (response.success && response.data?.subscriptions) {
          setSubscriptionsDetails(response.data.subscriptions);
          setPagination(response.data?.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message,
          });
        } else {
          setMessage({
            type: "error",
            text: "Unable to fetch subscriptions. Please try again later.",
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const getSubscriptionDetails = useCallback(async (subId: string) => {
    setLoading(true);
    setMessage(null);
    setSubDetails(null);
    try {
      const response = await apiService.getSubscriptionDetails(subId);
      if (response.success && response.data) {
        setSubDetails(response.data);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } else {
        setMessage({
          type: "error",
          text: "Unable to fetch subscription details. Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const deactivateSubscription = async (id: string) => {
    await apiService.deactivateSubscription(id);
  };

  const reactivateSubscription = async (id: string) => {
    await apiService.reactivateSubscription(id);
  };

  const exportSubscriptions = async (filters: SubscriptionFilters) => {
    return await apiService.exportSubscriptions(filters);
  };

  // PLANS ------------------------->
  const getAllPlans = useCallback(
    async (args?: GetArgs, args2?: GetSeacrhParams) => {
      const loader = args?.loader ?? false;
      if (loader) {
        setLoading(true);
      }
      setMessage(null);
      setPagination(null);
      setIPlans([]);
      try {
        const response = await apiService.getAllPlans(args2);
        if (response.success && response.data?.plans) {
          setIPlans(response.data.plans);
          setPagination(response.data.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message,
          });
        } else {
          setMessage({
            type: "error",
            text: "Unable to fetch plans. Please try again later.",
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const createPlan = async (payload: CreatePlanPayload) => {
    return await apiService.createPlan(payload);
  };

  // CAMPAIGNS ----------------->
  const getAllCampaigns = useCallback(async () => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await apiService.getAllCampaigns();
      if (response.success && response.data) {
        setCampaigns(response?.data as unknown[]);
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({ type: "error", text: error.message });
      } else {
        setMessage({ type: "error", text: "Unable to fetch campaigns." });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const createCampaign = async (payload: {
    name: string;
    description?: string;
    startsAt?: string;
    expiresAt?: string | null;
    promoConfig?: { maxExamsAllowed?: number };
  }) => {
    return await apiService.createCampaign(payload);
  };

  const generateCampaignLink = async (campaignId: string) => {
    return await apiService.generateCampaignLink(campaignId);
  };

  const deletePlan = async (id: string) => {
    return await apiService.deletePlan(id);
  };

  const getAllCoupons = useCallback(async (params: GetCouponsParams) => {
    setLoading(true);
    setPagination(null);
    setCoupons([]);
    try {
      const res = await apiService.getAllCoupons(params);
      if (res.success && res.data) {
        setCoupons(res.data.coupons);
        setPagination(res.data.pagination);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("Unable to fetch coupons. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const getCouponById = useCallback(async (id: string, loader?: boolean) => {
    if (loader) {
      setLoading(true);
      setCoupon(null);
    }

    try {
      const res = await apiService.getCouponById(id);
      if (res.success && res.data) {
        setCoupon(res.data);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("Unable to fetch coupon. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const value: AdminContextType = {
    loading,
    message,
    dashboardStats,
    pagination,
    courseFilters,
    examFilters,
    filterLoading,
    users,
    user,
    courses,
    course,
    exams,
    exam,
    subjects,
    subject,
    modes,
    mode,

    iPlans,
    iPlan,

    paymentsDetails,
    paymentDetail,
    userPayments,

    subscriptionsDetails,
    subDetails,

    coupons,
    coupon,

    getDashboardStats,

    getCouseFilters,
    getExamFilters,

    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
    getUserById,

    blockUserTemporarily,
    unblockUserTemporarily,
    blockUserPermanently,
    unblockUserPermanently,

    getAllCourses,
    createCourse,
    updateCourse,
    getCourseById,
    deleteCourse,

    getAllExams,
    createExam,
    updateExam,
    deleteExam,
    getExamById,

    getAllSubjects,
    createSubject,
    updateSubject,
    deleteSubject,
    getSubjectById,

    getAllModes,
    createMode,
    updateMode,
    deleteMode,
    getModeById,

    getAllPlans,
    createPlan,
    deletePlan,

    campaigns,
    getAllCampaigns,
    createCampaign,
    generateCampaignLink,

    getAllPayments,
    getPaymentDetails,
    getUserPaymentHistory,
    exportPayments,

    createSubscription,
    getAllSubscriptions,
    getSubscriptionDetails,
    exportSubscriptions,
    deactivateSubscription,
    reactivateSubscription,

    getAllCoupons,
    getCouponById,
  };

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
};

export default AdminContext;
