import { Plans } from '../../api';
import {
  CheckCircleIcon,
  CreditCardOffIcon,
  SearchIcon,
  ULeftTopIcon,
  WifiOffIcon,
} from '../../assets/icons';
import { AppColors } from '../../constants';
import { PaymentError, PaymentStatus } from '../../hooks';
import { rs } from '../../utils';

interface ModalConfig {
  status: PaymentStatus;
  Colors: AppColors;
  plan: Plans;
  handleModalClose: () => void;
  handleRetry: () => void;
  error: PaymentError | null;
}

export const getModalConfig = ({
  status,
  Colors,
  plan,
  error,
  handleModalClose,
  handleRetry,
}: ModalConfig) => {
  if (status === 'success')
    return {
      type: 'success' as const,
      icon: <CheckCircleIcon s={rs.font(28)} c={Colors.successLight} />,
      heading: 'Payment Successful!',
      subheading: `You're now on ${
        plan?.name ?? 'your new plan'
      }. Your AI exam prep just levelled up!`,
      actionLabel: 'Start Practising',
      secondary: undefined,
      action: handleModalClose,
    };
  if (status === 'cancelled')
    return {
      type: 'warning' as const,
      icon: <ULeftTopIcon s={rs.font(28)} c={Colors.limitLight} />,
      heading: 'Payment Cancelled',
      subheading:
        'No worries — your payment was not charged. Want to try again?',
      actionLabel: 'Try Again',
      secondary: 'Maybe later',
      action: handleRetry,
    };
  const code = error?.code;
  if (code === 'NETWORK_ERROR')
    return {
      type: 'error' as const,
      icon: <WifiOffIcon s={rs.font(28)} c={Colors.errorLight} />,
      heading: 'No Internet',
      subheading: 'Check your connection and try again.',
      actionLabel: 'Retry',
      secondary: 'Cancel',
      action: handleRetry,
    };
  if (code === 'VERIFY_FAILED')
    return {
      type: 'error' as const,
      icon: <SearchIcon s={rs.font(28)} c={Colors.errorLight} />,
      heading: 'Verification Failed',
      subheading:
        "Your payment went through but we couldn't verify it. Contact support with your payment ID.",
      actionLabel: 'Retry Verification',
      secondary: 'Contact Support',
      action: handleRetry,
    };
  return {
    type: 'error' as const,
    icon: <CreditCardOffIcon s={rs.font(28)} c={Colors.errorLight} />,
    heading: 'Payment Failed',
    subheading: error?.message ?? 'Something went wrong. Please try again.',
    actionLabel: 'Try Again',
    secondary: 'Maybe later',
    action: handleRetry,
  };
};
