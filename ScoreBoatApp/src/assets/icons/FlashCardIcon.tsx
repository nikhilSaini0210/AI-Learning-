import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const FlashCardIcon: FC<IconProps> = ({ s = rs.font(18), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.gold;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'cards-outline'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default FlashCardIcon;
