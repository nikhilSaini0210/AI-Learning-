import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useCallback, useMemo } from 'react';
import AppButton from './AppButton';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import { WaringIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  message: string;
  submessage?: string;
  btnLabel?: string;
  onPress?: () => void;
}

const ErrorState: FC<Props> = ({
  message,
  onPress,
  submessage,
  btnLabel = 'Retry',
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const onPressed = useCallback(() => {
    if (onPress) {
      onPress();
    }
  }, [onPress]);

  return (
    <View style={styles.stateWrap}>
      <WaringIcon />
      <Text style={styles.stateText}>{message}</Text>
      {submessage && <Text style={styles.errorSub}>{submessage}</Text>}
      <AppButton label={btnLabel} onPress={onPressed} variant="secondary" />
    </View>
  );
};

export default ErrorState;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    stateWrap: {
      alignItems: 'center',
      paddingVertical: rs.verticalScale(32),
      gap: rs.verticalScale(10),
    },
    stateText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      marginBottom: rs.moderateScale(10),
    },
    errorSub: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      textAlign: 'center',
      lineHeight: rs.font(20),
      marginBottom: rs.verticalScale(22),
    },
  });
