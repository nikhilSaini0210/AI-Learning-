import React, { useMemo } from 'react';
import { Modal, View, StyleSheet } from 'react-native';
import { AnimatedLogo } from '../ui';
import { useTheme } from '../../hooks';
import { AppColors } from '../../constants';

interface LoadingModalProps {
  visible: boolean;
}

const LoadingModal: React.FC<LoadingModalProps> = ({ visible }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <AnimatedLogo />
      </View>
    </Modal>
  );
};

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: Colors.backDropBg,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
  });

export default LoadingModal;
