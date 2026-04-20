import { create } from 'zustand';
import { UiState } from './interface';

export const useUiStore = create<UiState>()((set, get) => ({
  appLoading: false,
  setAppLoading: (val: boolean) => set({ appLoading: val }),

  loadingKeys: new Set(),
  startLoading: key =>
    set(s => ({ loadingKeys: new Set(s.loadingKeys).add(key) })),
  stopLoading: key =>
    set(s => {
      const n = new Set(s.loadingKeys);
      n.delete(key);
      return { loadingKeys: n };
    }),
  isLoading: key => get().loadingKeys.has(key),

  toasts: [],
  showToast: t =>
    set(s => ({
      toasts: [...s.toasts, { ...t, id: `${Date.now()}-${Math.random()}` }],
    })),
  dismissToast: id => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
  clearToasts: () => set({ toasts: [] }),

  activeModal: null,
  openModal: key => set({ activeModal: key }),
  closeModal: () => set({ activeModal: null }),

  //FEEDBACK MODAL
  feedbackModal: null,
  showFeedbackModal: config => set({ feedbackModal: config }),
  hideFeedbackModal: () => set({ feedbackModal: null }),

  //INPUT MODAL
  inputModal: null,
  showInputModal: config => set(state => ({ inputModal: config ?? state })),
  hideInputModal: () => set({ inputModal: null }),

  defaultValue: null,
  setDefaultValue: (val: string) =>
    set(state => ({
      defaultValue: val ?? state.defaultValue,
    })),
  resetDefaultVAlue: () => set({ defaultValue: null }),

  // Message AND Status
  message: null,
  status: 'idle',
  modalLoading: false,
  setMessageStatus: config =>
    set(state => ({
      message: config.message ?? state.message,
      status: config.status ?? state.status,
      modalLoading: config.modalLoading ?? state.modalLoading,
    })),

  clearMessageStatus: () =>
    set({
      message: null,
      status: 'idle',
      modalLoading: false,
    }),
}));

export const selectToasts = (s: UiState) => s.toasts;
export const selectActiveModal = (s: UiState) => s.activeModal;
