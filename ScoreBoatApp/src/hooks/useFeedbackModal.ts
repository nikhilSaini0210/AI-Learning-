import { useCallback } from 'react';
import { useUiStore } from '../store/ui.store';
import { FeedbackModalConfig } from '../store/interface';

type ShowOptions = Omit<FeedbackModalConfig, 'type'>;

export const useFeedbackModal = () => {
  const showFeedbackModal = useUiStore(s => s.showFeedbackModal);
  const hideFeedbackModal = useUiStore(s => s.hideFeedbackModal);

  const show = useCallback(
    (config: FeedbackModalConfig) => showFeedbackModal(config),
    [showFeedbackModal],
  );

  return {
    feedbackModal: {
      limit: (options: ShowOptions) => show({ type: 'limit', ...options }),
      success: (options: ShowOptions) => show({ type: 'success', ...options }),
      error: (options: ShowOptions) => show({ type: 'error', ...options }),
      warning: (options: ShowOptions) => show({ type: 'warning', ...options }),
      info: (options: ShowOptions) => show({ type: 'info', ...options }),
    },
    hideFeedbackModal,
  };
};
