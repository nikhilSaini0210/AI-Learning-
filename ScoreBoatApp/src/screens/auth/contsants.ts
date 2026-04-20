import { rs } from '../../utils';

export type TabKey = 'email' | 'mobile';

export type Icon = 'phone-portrait-outline' | 'mail-outline';

export const TABS: { key: TabKey; label: string; icon: Icon }[] = [
  { key: 'email', label: 'Email', icon: 'mail-outline' },
  { key: 'mobile', label: 'Mobile', icon: 'phone-portrait-outline' },
];

export const OTP_LENGTH = 6;
export const RESEND_COOLDOWN = 60;
export const BOX_SIZE = rs.scale(46);
export const BOX_GAP = rs.scale(10);

export const EMPTY_OTP = () => Array(OTP_LENGTH).fill('');
