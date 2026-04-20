import { StyleSheet, View, ViewStyle } from 'react-native';
import React, { FC, ReactNode } from 'react';
import { AppButton, ButtonVariant } from '../ui';
import { rs } from '../../utils';

interface Props {
  variant: ButtonVariant;
  label: string;
  onPress: () => void;
  style?: ViewStyle | ViewStyle[];
  icon?: ReactNode;
}

const QuestionCTA: FC<Props> = ({
  variant,
  label,
  onPress,
  style,
  icon: Icon,
}) => {
  return (
    <View style={[styles.ctaBtn, style]}>
      <AppButton
        variant={variant}
        label={label}
        onPress={onPress}
        icon={Icon}
      />
    </View>
  );
};

export default QuestionCTA;

const styles = StyleSheet.create({
  ctaBtn: {
    marginBottom: rs.verticalScale(16),
  },
});
