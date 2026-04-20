import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const EmptyIcon: FC<IconProps> = ({ s = rs.font(40), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.gold;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'package-variant'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default EmptyIcon;
