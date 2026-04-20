import axios from 'axios';
import { API_BASE_URL } from './constants';
import { Config } from '../constants';

let cached: string | null = null;
let promise: Promise<string> | null = null;

export const fetchCsrfToken = async (): Promise<string> => {
  if (cached) {
    return cached;
  }
  if (promise) {
    return promise;
  }

  promise = axios
    .get<{ csrfToken: string }>(
      `${API_BASE_URL}${Config.api.authEndpoints.csrfToken}`,
      {
        // withCredentials: true,
      },
    )
    .then(r => {
      cached = r.data.csrfToken;
      promise = null;
      return cached;
    })
    .catch((e: unknown) => {
      promise = null;
      throw e;
    });

  return promise;
};

export const invalidateCsrf = (): void => {
  cached = null;
};
