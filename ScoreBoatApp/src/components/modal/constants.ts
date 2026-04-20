import { ReactNode } from 'react';
import { rs } from '../../utils';
import { TextInputProps } from 'react-native';
import { OTPStatus } from '../ui/constants';
import { AppColors } from '../../constants';
import { getLimitConfig, getTypeConfig } from './helper';

export const SHEET_MAX_H = rs.screenHeight * 0.82;
export const TOP_SAFE_GAP = rs.verticalScale(60);
export const ITEM_HEIGHT = rs.verticalScale(60);
export const SEARCH_DEBOUNCE_MS = 200;

export interface SelectModalItem {
  [key: string]: unknown;
}

export type IconSource = string | ReactNode;

export interface SelectModalProps<T extends SelectModalItem> {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  data: T[];
  keyExtractor: (item: T) => string;
  labelExtractor: (item: T) => string;
  iconExtractor?: (item: T) => IconSource | undefined;
  subLabelExtractor?: (item: T) => string | undefined;
  selectedKeys: string[];
  onSelect: (item: T) => void;
  onConfirm?: () => void;
  confirmLabel?: string;
  multiSelect?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
  maxHeightFraction?: number;
  selectLoading?: boolean;
}

export interface RowProps<T extends SelectModalItem> {
  item: T;
  keyExtractor: (item: T) => string;
  labelExtractor: (item: T) => string;
  iconExtractor?: (item: T) => IconSource | undefined;
  subLabelExtractor?: (item: T) => string | undefined;
  isSelected: boolean;
  isMultiSelect: boolean;
  onSelect: (item: T) => void;
  index: number;
}

export const OTP_BOX_SIZE = rs.scale(46);
export const OTP_DEFAULT_LENGTH = 6;

export interface InputModalProps {
  visible: boolean;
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
  onClose: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  status?: OTPStatus;
  onChangeStatus?: (s: OTPStatus) => void;
  isSent?: boolean;
}

export interface OtpSectionProps {
  length: number;
  onChange: (v: string) => void;
  onChangeStatus: (s: OTPStatus) => void;
  status: OTPStatus;
  onResend?: () => void;
  resendLabel?: string;
  isSent?: boolean;
  loading?: boolean;
  error?: string | null;
}

export type FeedbackType = 'limit' | 'error' | 'success' | 'warning' | 'info';

export type LimitReason =
  | 'FLASHCARD_LIMIT_REACHED'
  | 'EXAM_LIMIT_REACHED'
  | 'MOCK_TEST_LIMIT_REACHED';

export interface FeedbackModalProps {
  visible: boolean;
  type: FeedbackType;
  reason?: LimitReason | string;
  icon?: ReactNode;
  heading?: string;
  subheading?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  onClose: () => void;
  dismissable?: boolean;
}

export interface VariantConfig {
  icon: ReactNode;
  heading: string;
  subheading: string;
  accent: string;
  accentLight: string;
  accentBg: string;
  gradient: string[];
  actionLabel: string;
  ringColor: string;
}

export const resolveConfig = (
  type: FeedbackType,
  Colors: AppColors,
  reason?: string,
  iconProp?: ReactNode,
  headProp?: string,
  subProp?: string,
  actProp?: string,
): {
  icon: ReactNode;
  heading: string;
  subheading: string;
  actionLabel: string;
  accent: string;
  accentLight: string;
  accentBg: string;
  gradient: string[];
  ringColor: string;
  colors?: AppColors;
} => {
  const TYPE_CONFIG = getTypeConfig(Colors);

  const base = TYPE_CONFIG[type];

  const LIMIT_CONFIG = getLimitConfig(Colors);

  const limitOverride =
    type === 'limit' && reason && reason in LIMIT_CONFIG
      ? LIMIT_CONFIG[reason as LimitReason]
      : null;

  return {
    icon: iconProp ?? limitOverride?.icon ?? base.icon,
    heading: headProp ?? limitOverride?.heading ?? base.heading,
    subheading: subProp ?? limitOverride?.subheading ?? base.subheading,
    actionLabel: actProp ?? base.actionLabel,
    accent: base.accent,
    accentLight: base.accentLight,
    accentBg: base.accentBg,
    gradient: base.gradient,
    ringColor: base.ringColor,
  };
};
