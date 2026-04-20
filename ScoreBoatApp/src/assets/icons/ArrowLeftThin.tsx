import React, { FC } from 'react';
import { IconProps } from './types';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

const ArrowLeftThin: FC<IconProps> = ({ s = rs.font(20), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.gold;

  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'arrow-left-thin'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default ArrowLeftThin;
