import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const Notification: FC<IconProps> = ({ s = rs.font(10.5), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.white;
  return (
    <Icon
      iconFamily="Ionicons"
      name={'notifications-outline'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default Notification;
