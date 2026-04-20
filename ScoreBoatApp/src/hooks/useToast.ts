import { useCallback } from 'react';
import { useUiStore } from '../store/ui.store';
import { ToastType } from '../store';

const DEFAULT_DURATION: Record<ToastType, number> = {
  success: 3000,
  error: 4500,
  info: 3500,
  warning: 4000,
};

export const useToast = () => {
  const showToast = useUiStore(s => s.showToast);
  const dismissToast = useUiStore(s => s.dismissToast);
  const clearToasts = useUiStore(s => s.clearToasts);

  const show = useCallback(
    (type: ToastType, message: string, duration?: number) =>
      showToast({
        type,
        message,
        duration: duration ?? DEFAULT_DURATION[type],
      }),
    [showToast],
  );

  return {
    toast: {
      success: (msg: string, duration?: number) =>
        show('success', msg, duration),
      error: (msg: string, duration?: number) => show('error', msg, duration),
      info: (msg: string, duration?: number) => show('info', msg, duration),
      warning: (msg: string, duration?: number) =>
        show('warning', msg, duration),
    },
    dismissToast,
    clearToasts,
  };
};
