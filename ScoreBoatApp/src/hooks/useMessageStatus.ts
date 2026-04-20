import { useCallback } from 'react';
import { useUiStore } from '../store';
import { MessageStatusConfig } from '../store/interface';

export const useMessageStatus = () => {
  const setMessageStatus = useUiStore(s => s.setMessageStatus);
  const clearMessageStatus = useUiStore(s => s.clearMessageStatus);
  const setDefaultValue = useUiStore(s => s.setDefaultValue);
  const resetDefaultValue = useUiStore(s => s.resetDefaultVAlue);
  const message = useUiStore(s => s.message);
  const status = useUiStore(s => s.status);
  const modalLoading = useUiStore(s => s.modalLoading);
  const defaultValue = useUiStore(s => s.defaultValue);

  const set = useCallback(
    (config: MessageStatusConfig) => setMessageStatus(config),
    [setMessageStatus],
  );

  const setDV = useCallback(
    (v: string) => setDefaultValue(v),
    [setDefaultValue],
  );

  return {
    ms: {
      success: (mes: string) => set({ message: mes, status: 'success' }),

      error: (mes: string) => set({ message: mes, status: 'error' }),

      idle: () => set({ status: 'idle' }),

      loading: (loading: boolean) => set({ modalLoading: loading }),

      dV: (v: string) => setDV(v),
    },
    clearMessageStatus,
    resetDefaultValue,
    modalLoading,
    modalMessage: message,
    modalStatus: status,
    defaultValue,
  };
};
