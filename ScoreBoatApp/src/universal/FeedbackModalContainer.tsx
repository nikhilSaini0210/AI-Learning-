import React, { FC } from 'react';
import { useUiStore } from '../store';
import { FeedbackModal } from '../components/modal';

const FeedbackModalContainer: FC = () => {
  const config = useUiStore(s => s.feedbackModal);
  const hideFeedbackModal = useUiStore(s => s.hideFeedbackModal);

  return (
    <FeedbackModal
      visible={config !== null}
      type={config?.type ?? 'info'}
      reason={config?.reason}
      icon={config?.icon}
      heading={config?.heading}
      subheading={config?.subheading}
      actionLabel={config?.actionLabel}
      onAction={config?.onAction}
      secondaryLabel={config?.secondaryLabel}
      onSecondary={config?.onSecondary}
      dismissable={config?.dismissable}
      onClose={hideFeedbackModal}
    />
  );
};

export default FeedbackModalContainer;