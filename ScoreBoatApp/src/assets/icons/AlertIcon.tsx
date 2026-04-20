import React, { FC } from 'react';
import { IconProps } from './types';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

const AlertIcon: FC<IconProps> = ({ s = rs.font(10.5), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.white;

  return (
    <Icon
      iconFamily="Ionicons"
      name={'alert-outline'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default AlertIcon;
