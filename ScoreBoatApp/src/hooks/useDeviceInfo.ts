import { useMemo } from 'react';
import DeviceInfo from 'react-native-device-info';

interface DeviceInfo {
  appVersion: string;
  buildNumber: string;
  systemName: string;
  systemVersion: string;
  deviceId: string;
  deviceName: string;
  isEmulator: boolean;
}

export const useDeviceInfo = (): DeviceInfo => {
  const deviceName = DeviceInfo.getDeviceNameSync();
  const isEmulator = DeviceInfo.isEmulatorSync();

  return useMemo(() => {
    return {
      appVersion: DeviceInfo.getVersion(),
      buildNumber: DeviceInfo.getBuildNumber(),
      systemName: DeviceInfo.getSystemName(),
      systemVersion: DeviceInfo.getSystemVersion(),
      deviceId: DeviceInfo.getDeviceId(),
      deviceName,
      isEmulator,
    };
  }, [deviceName, isEmulator]);
};
