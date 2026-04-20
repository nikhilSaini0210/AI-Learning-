import { rs } from './responsive';

const STARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  top: Math.abs(Math.sin(i * 37.3) * rs.screenHeight * 0.85),
  left: Math.abs(Math.cos(i * 53.7) * rs.screenWidth),
  size: 1.5 + Math.abs(Math.sin(i * 17)) * 2.5,
  opacity: 0.15 + Math.abs(Math.cos(i * 23)) * 0.45,
}));

const LOGIN_STARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  top: `${Math.random() * 100}%` as `${number}%`,
  left: `${Math.random() * 100}%` as `${number}%`,
  size: Math.random() * 2.4 + 1,
  opacity: Math.random() * 0.35 + 0.08,
}));

const SIMPLE_STARS = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  top: `${Math.random() * 100}%` as `${number}%`,
  left: `${Math.random() * 100}%` as `${number}%`,
  size: Math.random() * 2.2 + 0.8,
  opacity: Math.random() * 0.28 + 0.06,
}));

const COUNTRY_CODES = ['+91', '+1', '+44', '+61', '+971'];

const LINKS = {
  PRIVACY_POLICY: 'https://scoreboat.com/privacy-policy',
  TERMS_CONDITIONS: 'https://scoreboat.com/terms-and-conditions',
  TERMS: 'https://scoreboat.com/terms',
  RATE_APP_IOS: 'itms-apps://itunes.apple.com/app/idYOUR_APP_ID',
  RATE_APP_ANDROID: 'market://details?id=com.your.package',
  FACEBOOK: 'https://www.facebook.com/profile.php?id=61587054743169',
  INSTA: 'https://www.instagram.com/score_boat/',
  BLOG: "https://scoreboat.blogspot.com/2026/01/a-mock-test-is-powerful-and.html",
  ABOUT_US: "https://scoreboat.com",
} as const;

export { STARS, LOGIN_STARS, SIMPLE_STARS, COUNTRY_CODES, LINKS };
