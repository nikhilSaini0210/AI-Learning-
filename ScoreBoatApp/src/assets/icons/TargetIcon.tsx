import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const TargetIcon: FC<IconProps> = ({ s = rs.font(20), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.error;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'target'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default TargetIcon;
