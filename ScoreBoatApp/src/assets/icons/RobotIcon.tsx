import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const RobotIcon: FC<IconProps> = ({ s = rs.font(9.5), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.success;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'robot-outline'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default RobotIcon;
