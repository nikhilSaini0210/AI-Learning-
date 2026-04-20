import { Config } from "../constants";

export const API_BASE_URL =
  `${Config.api.baseUrl}${Config.api.prefix}` as const;

export const AUTH_BYPASS = [
  '/auth/login',
  '/auth/register',
  '/auth/mobile/register',
  '/auth/refresh',
  '/auth/logout',
  '/csrf-token',
  '/payment/webhook',
  '/public/',
] as const;

export const CSRF_METHODS = ['post', 'put', 'delete', 'patch'] as const;
export type CsrfMethod = (typeof CSRF_METHODS)[number];
