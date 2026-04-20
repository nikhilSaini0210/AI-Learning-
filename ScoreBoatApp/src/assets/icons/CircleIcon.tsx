import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const CircleIcon: FC<IconProps> = ({ s = rs.font(2), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.textSecondary;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'circle'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default CircleIcon;
