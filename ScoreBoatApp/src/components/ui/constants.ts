import { rs } from '../../utils';

export type OTPStatus = 'idle' | 'error' | 'success';

export const OTP_LENGTH = 6;
export const RESEND_COOLDOWN = 60;
export const BOX_SIZE = rs.scale(46);
export const BOX_GAP = rs.scale(8);
