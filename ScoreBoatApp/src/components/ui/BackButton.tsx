import { StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import React, { FC, useCallback, useMemo } from 'react';
import { goBack, rs } from '../../utils';
import {  AppColors, Fonts } from '../../constants';
import { BackArrow } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  backtitle?: string;
  style?: ViewStyle | ViewStyle[];
  onGotoBack?: () => void;
}

const BackButton: FC<Props> = ({ backtitle, style, onGotoBack}) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);

  const handleBack = useCallback(() => {
    if(onGotoBack) {
      onGotoBack()
      return;
    }
    goBack?.();
  }, [onGotoBack])

  return (
    <TouchableOpacity
      style={[s.backBtn, style]}
      onPress={handleBack}
      activeOpacity={0.7}
    >
      <BackArrow styles={s.backArrow} />
      {backtitle && <Text style={s.backText}>{backtitle}</Text>}
    </TouchableOpacity>
  );
};

export default BackButton;

const getStyles = (Colors: AppColors) => StyleSheet.create({
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs.scale(4),
    paddingVertical: rs.verticalScale(6),
    paddingHorizontal: rs.scale(2),
  },
  backArrow: {
    marginBottom: rs.moderateScale(2),
  },
  backText: {
    fontSize: rs.font(13),
    fontFamily: Fonts.Medium,
    color: Colors.gold,
  },
});
