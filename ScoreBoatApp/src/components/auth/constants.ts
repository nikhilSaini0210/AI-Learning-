import { rs } from '../../utils';

export type OTPStatus = 'idle' | 'error' | 'success';
export const OTP_LENGTH = 6;
export const BORDER_RADIUS = rs.moderateScale(24);
export const TAB_W = rs.wp(84) / 2;

export type MobileStep = 'number' | 'otp';
export const RESEND_COUNTDOWN = 60;
export const EMPTY_OTP = () => Array(OTP_LENGTH).fill('');
