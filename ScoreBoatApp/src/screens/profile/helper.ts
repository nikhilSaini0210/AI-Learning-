import { AddCourseExamPayload, MobileOtpPayload, userApi } from '../../api';
import { onboardingApi } from '../../api/onboardingApi';
import { useUiStore } from '../../store';
import { ERRORS, getApiError } from '../../utils';

export const addMobileNum = async (mobile: string) => {
  const { setMessageStatus, showToast } = useUiStore.getState();

  try {
    setMessageStatus({ modalLoading: true });
    const r = await userApi.addMobile({
      mobile: mobile,
      mobileCountryCode: '+91',
    });

    if (r.data.success) {
      showToast({
        message: r.data.message ?? 'Otp send to your mobile number',
        type: 'success',
      });
      setMessageStatus({
        status: 'success',
        modalLoading: false,
      });
      return true;
    }
  } catch (error) {
    const errorCon = getApiError(error);

    if (!errorCon) {
      setMessageStatus({
        message: ERRORS.SOMETHING_WRONG.message,
        status: 'error',
        modalLoading: false,
      });
      return false;
    }

    setMessageStatus({
      message: errorCon.userMessage ?? ERRORS.INVALID_MOBILE.message,
      status: 'error',
      modalLoading: false,
    });
    return false;
  } finally {
    setMessageStatus({ modalLoading: false });
  }
};

export const resendMobileOtp = async ({ mobile }: { mobile: string }) => {
  const { setMessageStatus, showToast, defaultValue } = useUiStore.getState();

  try {
    setMessageStatus({ modalLoading: true });
    const r = await userApi.resendMobileOtp({
      mobile: defaultValue ?? mobile,
      mobileCountryCode: '+91',
    });

    if (r.data.success) {
      showToast({
        message: r.data.message ?? 'Otp re-send to your mobile number',
        type: 'success',
      });
      setMessageStatus({
        status: 'success',
        modalLoading: false,
      });
      return true;
    }
  } catch (error) {
    const errorCon = getApiError(error);

    if (!errorCon) {
      setMessageStatus({
        message: ERRORS.SOMETHING_WRONG.message,
        status: 'error',
        modalLoading: false,
      });
      return false;
    }

    setMessageStatus({
      message: errorCon.userMessage ?? ERRORS.INVALID_MOBILE.message,
      status: 'error',
      modalLoading: false,
    });
    return false;
  } finally {
    setMessageStatus({ modalLoading: false });
  }
};

export const verifyMobileOtp = async (payload: MobileOtpPayload) => {
  const { setMessageStatus, showToast } = useUiStore.getState();

  try {
    setMessageStatus({ modalLoading: true });
    const r = await userApi.verifyMobileOtp({
      mobile: payload.mobile,
      mobileCountryCode: payload.mobileCountryCode,
      otp: payload.otp,
    });

    if (r.data.success) {
      showToast({
        message: r.data.message ?? 'Mobile number verify successfully.',
        type: 'success',
      });
      setMessageStatus({
        status: 'success',
        modalLoading: false,
      });
      await userApi.getProfile();
      return true;
    }
  } catch (error) {
    const errorCon = getApiError(error);

    if (!errorCon) {
      setMessageStatus({
        message: ERRORS.SOMETHING_WRONG.message,
        status: 'error',
        modalLoading: false,
      });
      return false;
    }

    setMessageStatus({
      message: errorCon.userMessage ?? ERRORS.INVALID_OTP.message,
      status: 'error',
      modalLoading: false,
    });
    return false;
  } finally {
    setMessageStatus({ modalLoading: false });
  }
};

export const addEmail = async (email: string) => {
  const { setMessageStatus, showToast } = useUiStore.getState();

  try {
    setMessageStatus({ modalLoading: true });
    const r = await userApi.addEmail(email);

    if (r.data.success) {
      showToast({
        message: r.data.message ?? 'Otp send to your email address',
        type: 'success',
      });
      setMessageStatus({
        status: 'success',
        modalLoading: false,
      });
      return true;
    }
  } catch (error) {
    const errorCon = getApiError(error);

    if (!errorCon) {
      setMessageStatus({
        message: ERRORS.SOMETHING_WRONG.message,
        status: 'error',
        modalLoading: false,
      });
      return false;
    }

    setMessageStatus({
      message: errorCon.userMessage ?? ERRORS.INVALID_MOBILE.message,
      status: 'error',
      modalLoading: false,
    });
    return false;
  } finally {
    setMessageStatus({ modalLoading: false });
  }
};

export const resendEmailOtp = async (email: string) => {
  const { setMessageStatus, showToast, defaultValue } = useUiStore.getState();

  try {
    setMessageStatus({ modalLoading: true });
    const r = await userApi.resendEmailOtp(email ?? defaultValue);

    if (r.data.success) {
      showToast({
        message: r.data.message ?? 'Otp re-send to your email address',
        type: 'success',
      });
      setMessageStatus({
        status: 'success',
        modalLoading: false,
      });
      return true;
    }
  } catch (error) {
    const errorCon = getApiError(error);

    if (!errorCon) {
      setMessageStatus({
        message: ERRORS.SOMETHING_WRONG.message,
        status: 'error',
        modalLoading: false,
      });
      return false;
    }

    setMessageStatus({
      message: errorCon.userMessage ?? ERRORS.INVALID_MOBILE.message,
      status: 'error',
      modalLoading: false,
    });
    return false;
  } finally {
    setMessageStatus({ modalLoading: false });
  }
};

export const verifyEmailOtp = async (otp: string) => {
  const { setMessageStatus, showToast } = useUiStore.getState();

  try {
    setMessageStatus({ modalLoading: true });
    const r = await userApi.verifyEmailOtp(otp);

    if (r.data.success) {
      showToast({
        message: r.data.message ?? 'Email verify successfully.',
        type: 'success',
      });
      setMessageStatus({
        status: 'success',
        modalLoading: false,
      });
      await userApi.getProfile();
      return true;
    }
  } catch (error) {
    const errorCon = getApiError(error);

    if (!errorCon) {
      setMessageStatus({
        message: ERRORS.SOMETHING_WRONG.message,
        status: 'error',
        modalLoading: false,
      });
      return false;
    }

    setMessageStatus({
      message: errorCon.userMessage ?? ERRORS.INVALID_OTP.message,
      status: 'error',
      modalLoading: false,
    });
    return false;
  } finally {
    setMessageStatus({ modalLoading: false });
  }
};

export const fetchCourses = async () => {
  try {
    const r = await onboardingApi.getCourses();
    if (r.data.success) {
      return {
        courses: r.data.data ?? [],
        success: true,
        message: '',
      };
    }
  } catch (error) {
    const errorCon = getApiError(error);

    if (!errorCon) {
      return {
        courses: [],
        success: false,
        message: ERRORS.SOMETHING_WRONG.message,
      };
    }

    return {
      courses: [],
      success: false,
      message: errorCon.userMessage ?? ERRORS.SOMETHING_WRONG.message,
    };
  }
};

export const fetchExams = async (courseId: string) => {
  try {
    const r = await onboardingApi.getExams({ courseId });
    if (r.data.success) {
      return {
        exams: r.data.data ?? [],
        success: true,
        message: '',
      };
    }
  } catch (error) {
    const errorCon = getApiError(error);

    if (!errorCon) {
      return {
        exams: [],
        success: false,
        message: ERRORS.SOMETHING_WRONG.message,
      };
    }

    return {
      exams: [],
      success: false,
      message: errorCon.userMessage ?? ERRORS.SOMETHING_WRONG.message,
    };
  }
};

export const addExamAndCourse = async (payload: AddCourseExamPayload) => {
  try {
    const r = await userApi.addCourseAndExam(payload);
    if (r.data.success) {
      await userApi.getProfile();
      return {
        success: true,
        message: r.data.message,
      };
    }
  } catch (error) {
    const errorCon = getApiError(error);

    if (!errorCon) {
      return {
        success: false,
        message: ERRORS.SOMETHING_WRONG.message,
      };
    }

    return {
      success: false,
      message: errorCon.userMessage ?? ERRORS.SOMETHING_WRONG.message,
    };
  }
};
