import { ReactNode } from 'react';
import { AuthUser, Subscription } from '../api';
import { FeedbackType } from '../components/modal';
import { TextInputProps } from 'react-native';
import { OTPStatus } from '../components/ui/constants';

//<=========== AUTH ===============>
export interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  sessionId: string | null;
  tokenExpiry: number | null;
  user: AuthUser | null;
  subscription: Subscription | null;

  isAuthenticated: boolean;
  isHydrated: boolean;

  setSession: (p: {
    accessToken: string;
    sessionId?: string;
    refreshToken?: string;
  }) => boolean;
  setUser: (u: AuthUser) => void;
  setSubscription: (s: Subscription) => void;
  setAccessToken: (token: string) => boolean;
  updateUser: (patch: Partial<AuthUser>) => void;
  clearSession: () => void;

  _onHydrated: () => void;
}

//<=========== SETTINGS ===============>

export type AppTheme = 'light' | 'dark' | 'system';
export type AppLanguage = 'en' | 'hi' | 'mr' | (string & {});

export interface SettingsState {
  theme: AppTheme;
  language: AppLanguage;
  notificationsEnabled: boolean;
  onboardingDone: boolean;
  lastActiveRoute: string | null;
  isHydrated: boolean;

  setTheme: (v: AppTheme) => void;
  setLanguage: (v: AppLanguage) => void;
  setNotifications: (v: boolean) => void;
  setOnboardingDone: (v: boolean) => void;
  setLastActiveRoute: (v: string) => void;
  resetSettings: () => void;
  _onHydrated: () => void;
}

export const DEFAULTS = {
  theme: 'system' as AppTheme,
  language: 'en' as AppLanguage,
  notificationsEnabled: true,
  onboardingDone: false,
  lastActiveRoute: null,
} as const;

//<=========== UI ===============>

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

export interface UiState {
  appLoading: boolean;
  setAppLoading: (key: boolean) => void;
  // Loading
  loadingKeys: Set<string>;
  startLoading: (key: string) => void;
  stopLoading: (key: string) => void;
  isLoading: (key: string) => boolean;

  // Toasts
  toasts: Toast[];
  showToast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
  clearToasts: () => void;

  // Modal
  activeModal: string | null;
  openModal: (key: string) => void;
  closeModal: () => void;

  // Feed modal
  feedbackModal: FeedbackModalConfig | null;
  showFeedbackModal: (config: FeedbackModalConfig) => void;
  hideFeedbackModal: () => void;

  // INPUT MODAL
  inputModal: InputModalConfig | null;
  showInputModal: (config: InputModalConfig) => void;
  hideInputModal: () => void;

  //Default value
  defaultValue: string | null;
  setDefaultValue: (val: string) => void;
  resetDefaultVAlue: () => void;
  // Message AND Status
  message: string | null;
  status: OTPStatus;
  modalLoading: boolean;
  setMessageStatus: (config: MessageStatusConfig) => void;
  clearMessageStatus: () => void;
}

// FEEDBACK MODAL
export type FeedbackModalConfig = {
  type: FeedbackType;
  reason?: string;
  icon?: ReactNode;
  heading?: string;
  subheading?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  dismissable?: boolean;
};

// INPUT MODAL
export type InputModalConfig = {
  mode: 'input' | 'otp';
  inputType?: 'email' | 'mobile';
  title: string;
  subtitle?: string;
  icon?: string | ReactNode;
  inputLabel?: string;
  inputProps?: Omit<TextInputProps, 'value' | 'onChangeText' | 'style'>;
  value?: string;
  onChangeText?: (v: string) => void;
  isPassword?: boolean;
  otpLength?: number;
  onResend?: () => void;
  resendLabel?: string;
  error?: string;
  onConfirm: (value: string) => void;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  status?: OTPStatus;
  onChangeStatus?: (s: OTPStatus) => void;
  isSent?: boolean;
};

export type MessageStatusConfig = {
  message?: string;
  status?: OTPStatus;
  modalLoading?: boolean;
};

export type NetworkStatus = 'online' | 'slow' | 'offline';

export interface NetworkState {
  status: NetworkStatus;
  isVisible: boolean;
  strength: number;
  setStatus: (status: NetworkStatus) => void;
  setVisible: (visible: boolean) => void;
  setStrength: (strength: number) => void;
}
