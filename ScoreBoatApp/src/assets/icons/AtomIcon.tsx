import React, { FC } from 'react';
import { IconProps } from './types';

import { Icon } from '../../components/ui';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

const AtomIcon: FC<IconProps> = ({ s = rs.font(10.5), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.textSecondary;

  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'atom'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default AtomIcon;
