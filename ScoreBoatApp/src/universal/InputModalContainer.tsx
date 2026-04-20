import React, { FC } from 'react';
import { useUiStore } from '../store';
import { InputModal } from '../components/modal';

const InputModalContainer: FC = () => {
  const config = useUiStore(s => s.inputModal);
  const hideInputModal = useUiStore(s => s.hideInputModal);

  return (
    <InputModal
      visible={config !== null}
      mode={config?.mode ?? 'input'}
      inputType={config?.inputType}
      title={config?.title ?? ''}
      subtitle={config?.subtitle}
      icon={config?.icon}
      inputLabel={config?.inputLabel}
      inputProps={config?.inputProps}
      value={config?.value}
      onChangeText={config?.onChangeText}
      isPassword={config?.isPassword}
      otpLength={config?.otpLength}
      onResend={config?.onResend}
      resendLabel={config?.resendLabel}
      error={config?.error}
      onConfirm={config?.onConfirm ?? (() => {})}
      confirmLabel={config?.confirmLabel}
      cancelLabel={config?.cancelLabel}
      loading={config?.loading}
      status={config?.status}
      onChangeStatus={config?.onChangeStatus}
      onClose={hideInputModal}
      isSent={config?.isSent}
    />
  );
};

export default InputModalContainer;
