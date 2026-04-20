import { useState, useCallback, useEffect, useRef } from 'react';
import { ApiError, Pagination } from '../api';
import { useUiStore } from '../store';

interface Options<T> {
  immediate?: boolean;
  args?: unknown[];
  errorToast?: boolean;
  successToast?: string;
  onSuccess?: (data: T) => void;
  onError?: (err: ApiError) => void;
}

interface Return<T> {
  data: T | null;
  pagination: Pagination | null;
  loading: boolean;
  error: ApiError | null;
  execute: (...args: unknown[]) => Promise<T | null>;
  reset: () => void;
}

export const useApi = <T>(
  apiFn: (
    ...args: unknown[]
  ) => Promise<{ data: { data?: T; pagination?: Pagination } }>,
  options: Options<T> = {},
): Return<T> => {
  const {
    immediate = false,
    args = [],
    errorToast = true,
    successToast,
    onSuccess,
    onError,
  } = options;
  const [data, setData] = useState<T | null>(null);
  const [pagination, setPagination] = useState<Pagination| null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const { showToast } = useUiStore();
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const execute = useCallback(
    async (...call: unknown[]): Promise<T | null> => {
      setLoading(true);
      setError(null);
      try {
        const r = await apiFn(...(call.length ? call : args));
        const result = (r.data?.data ?? null) as T | null;
        const pageData = r.data?.pagination ?? null;
        if (alive.current) {
          setData(result);
          setPagination(pageData);
          if (successToast)
            showToast({ type: 'success', message: successToast });
          onSuccess?.(result as T);
        }
        return result;
      } catch (err: unknown) {
        const e = err as ApiError;
        if (alive.current) {
          setError(e);
          if (e.status !== 429 && errorToast)
            showToast({
              type: 'error',
              message: e?.userMessage ?? 'Something went wrong.',
            });
          onError?.(e);
        }
        return null;
      } finally {
        if (alive.current) setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apiFn],
  );

  useEffect(() => {
    if (immediate)
      execute(
        ...args,
      ); /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, []);

  return {
    data,
    pagination,
    loading,
    error,
    execute,
    reset: useCallback(() => {
      setData(null);
      setError(null);
      setLoading(false);
    }, []),
  };
};
