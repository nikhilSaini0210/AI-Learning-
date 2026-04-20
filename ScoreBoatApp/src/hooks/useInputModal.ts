import { useCallback } from 'react';
import { useUiStore } from '../store';
import { InputModalConfig } from '../store/interface';

type InputOptions = Omit<InputModalConfig, 'mode'>;
type OtpOptions = Omit<
  InputModalConfig,
  'mode' | 'value' | 'onChangeText' | 'isPassword' | 'inputLabel' | 'inputProps'
>;

export const useInputModal = () => {
  const showInputModal = useUiStore(s => s.showInputModal);
  const hideInputModal = useUiStore(s => s.hideInputModal);

  const show = useCallback(
    (config: InputModalConfig) => showInputModal(config),
    [showInputModal],
  );

  return {
    inputModal: {
      input: (options: InputOptions) => show({ mode: 'input', ...options }),
      otp: (options: OtpOptions) => show({ mode: 'otp', ...options }),
    },
    hideInputModal,
  };
};
