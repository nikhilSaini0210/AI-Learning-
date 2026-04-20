import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React, { FC } from 'react';
import { useUiStore } from '../store';
import { rs } from '../utils';
import { ToastItem } from '../components/ui';

const useSafeInsets = () => {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
};

const ToastContainer: FC = () => {
  const toasts = useUiStore(s => s.toasts);
  const dismissToast = useUiStore(s => s.dismissToast);
  const insets = useSafeInsets();

  if (toasts.length === 0) return null;

  return (
    <View
      style={[
        styles.root,
        {
          top:
            insets.top +
            (Platform.OS === 'android'
              ? rs.verticalScale(8)
              : rs.verticalScale(4)),
        },
      ]}
      pointerEvents="box-none"
    >
      {[...toasts].reverse().map((t, idx) => (
        <ToastItem key={t.id} toast={t} onDone={dismissToast} index={idx} />
      ))}
    </View>
  );
};

export default ToastContainer;

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: rs.wp(4),
    right: rs.wp(4),
    zIndex: 9999,
    pointerEvents: 'box-none',
  },
});
